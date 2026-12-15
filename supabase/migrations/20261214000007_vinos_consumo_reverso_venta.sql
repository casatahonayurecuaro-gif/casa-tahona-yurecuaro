-- VINOS: reverso atomico de una venta creada por una liquidacion de consumo.
BEGIN;
CREATE OR REPLACE FUNCTION public.protect_vinos_consumption_sale()
RETURNS trigger LANGUAGE plpgsql security invoker SET search_path=public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.vinos_consumptions WHERE sale_id=OLD.id) THEN
    IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Venta vinculada a consumo; usa la conciliacion de consumo.'; END IF;
    IF NEW.total IS DISTINCT FROM OLD.total OR NEW.payment_method IS DISTINCT FROM OLD.payment_method
       OR NEW.credit_used IS DISTINCT FROM OLD.credit_used
       OR (NEW.deleted_at IS DISTINCT FROM OLD.deleted_at AND NOT (
         OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL AND EXISTS (
           SELECT 1 FROM public.vinos_consumptions WHERE sale_id=OLD.id AND status='CANCELLED'
             AND cancelled_by IS NOT NULL AND cancel_reason IS NOT NULL))) THEN
      RAISE EXCEPTION 'Venta vinculada a consumo liquidado; requiere conciliacion de consumo.';
    END IF;
  END IF;
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END; $$;

CREATE OR REPLACE FUNCTION public.reverse_vinos_consumption_sale(p_sale_id uuid,p_actor_id text,p_reason text)
RETURNS void LANGUAGE plpgsql security invoker SET search_path=public AS $$
DECLARE
  c public.vinos_consumptions%ROWTYPE;
  s public.sales%ROWTYPE;
  i record;
  v_stock numeric;
  v_qty numeric;
BEGIN
  IF nullif(trim(p_actor_id),'') IS NULL OR nullif(trim(p_reason),'') IS NULL
     OR length(trim(p_reason))>500 THEN RAISE EXCEPTION 'Indica usuario y motivo de eliminacion.'; END IF;
  SELECT * INTO STRICT c FROM public.vinos_consumptions WHERE sale_id=p_sale_id FOR UPDATE;
  IF c.status<>'SETTLED' THEN RAISE EXCEPTION 'El consumo no esta liquidado o ya fue cancelado.'; END IF;
  SELECT * INTO STRICT s FROM public.sales WHERE id=p_sale_id FOR UPDATE;
  IF s.deleted_at IS NOT NULL THEN RAISE EXCEPTION 'La venta ya fue eliminada.'; END IF;
  IF EXISTS (SELECT 1 FROM public.credit_payments WHERE sale_id=p_sale_id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'La venta tiene abonos registrados; concilia esos pagos antes de eliminarla.';
  END IF;
  IF coalesce(s.wallet_used,0)<>0 OR s.coupon_code IS NOT NULL OR s.promotion_id IS NOT NULL THEN
    RAISE EXCEPTION 'La venta tiene monedero o promociones; requiere conciliacion manual.';
  END IF;
  FOR i IN SELECT * FROM public.vinos_consumption_items WHERE consumption_id=c.id ORDER BY product_id LOOP
    v_qty:=i.qty_out-i.qty_returned;
    IF v_qty>0 THEN
      SELECT qty INTO STRICT v_stock FROM public.product_stocks
        WHERE branch_id=c.branch_id AND product_id=i.product_id FOR UPDATE;
      UPDATE public.product_stocks SET qty=qty+v_qty
        WHERE branch_id=c.branch_id AND product_id=i.product_id;
      INSERT INTO public.vinos_consumption_movements(consumption_id,product_id,branch_id,event,qty,stock_before,stock_after,actor_id)
        VALUES(c.id,i.product_id,c.branch_id,'CANCELACION',v_qty,v_stock,v_stock+v_qty,p_actor_id);
    END IF;
  END LOOP;
  UPDATE public.vinos_consumptions SET status='CANCELLED',cancelled_at=now(),cancelled_by=p_actor_id,
    cancel_reason=trim(p_reason) WHERE id=c.id;
  UPDATE public.sales SET deleted_at=now(),delete_note=trim(p_reason) WHERE id=p_sale_id;
END; $$;
REVOKE ALL ON FUNCTION public.reverse_vinos_consumption_sale(uuid,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reverse_vinos_consumption_sale(uuid,text,text) TO anon,authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
