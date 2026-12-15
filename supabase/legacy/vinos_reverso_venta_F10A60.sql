-- VINOS / Casa Tahona: reverso exclusivo de V-F10A60.
-- Requiere ejecutar primero vinos_consumo_reverso_venta.sql.
-- Confirma el importe del ticket ($96,867.50) y una sola coincidencia.
-- Al ejecutarlo, la venta y el consumo quedan cancelados y solo las piezas
-- consumidas vuelven al stock. No se realiza ningun reembolso de dinero.
BEGIN;
DO $$
DECLARE
  v_sale_id uuid;
  v_matches integer;
  v_consumption_id uuid;
BEGIN
  IF to_regprocedure('public.reverse_vinos_consumption_sale(uuid,text,text)') IS NULL THEN
    RAISE EXCEPTION 'Primero ejecuta vinos_consumo_reverso_venta.sql en VINOS.';
  END IF;

  SELECT count(*) INTO v_matches
  FROM public.sales
  WHERE upper(left(id::text,6))='F10A60'
    AND total=96867.50
    AND deleted_at IS NULL;
  IF v_matches<>1 THEN
    RAISE EXCEPTION 'Se esperaba una unica venta activa V-F10A60 por 96867.50; se encontraron %.',v_matches;
  END IF;
  SELECT id INTO v_sale_id FROM public.sales
  WHERE upper(left(id::text,6))='F10A60' AND total=96867.50 AND deleted_at IS NULL;

  SELECT id INTO v_consumption_id FROM public.vinos_consumptions
  WHERE sale_id=v_sale_id AND status='SETTLED';
  IF v_consumption_id IS NULL THEN
    RAISE EXCEPTION 'La venta V-F10A60 no tiene un consumo liquidado asociado.';
  END IF;

  PERFORM public.reverse_vinos_consumption_sale(
    v_sale_id,
    'Administrador Principal',
    'venta ya fue pagada'
  );
END $$;
COMMIT;

-- Consulta de comprobacion despues de ejecutar el bloque anterior:
SELECT s.id AS sale_id, s.deleted_at, s.delete_note,
       c.id AS consumo_id, c.folio, c.status AS estado_consumo,
       c.cancelled_at, c.cancelled_by, c.cancel_reason
FROM public.sales s
JOIN public.vinos_consumptions c ON c.sale_id=s.id
WHERE upper(left(s.id::text,6))='F10A60';
