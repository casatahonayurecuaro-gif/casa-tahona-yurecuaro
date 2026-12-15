import {chromium} from '@playwright/test';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const access=JSON.parse(readFileSync('.local-access.json','utf8'));
const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const errors=[],responses=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('response',async response=>{if(response.status()>=400 && response.url().includes('56321'))responses.push({url:response.url(),status:response.status(),body:await response.text().catch(()=> '')});});
const assertSingleFocus = async locator => {
 const focus = await locator.evaluate(element => {
  const {outlineWidth, outlineStyle, outlineOffset, boxShadow, borderTopColor} = getComputedStyle(element);
  return {outlineWidth, outlineStyle, outlineOffset, boxShadow, borderTopColor};
 });
 assert.deepEqual(focus, {
  outlineWidth: '2px', outlineStyle: 'solid', outlineOffset: '-2px',
  boxShadow: 'none', borderTopColor: 'rgba(0, 0, 0, 0)',
 });
};
const results=[];mkdirSync('docs/sdd/screenshots',{recursive:true});
try {
 await page.goto('http://127.0.0.1:3100/');
 await page.waitForURL('**/vinos/ventas');
 const loginField = page.getByRole('textbox', {name: 'Usuario o correo'});
 await loginField.click();
 await assertSingleFocus(page.locator('.ui-login-field'));
 assert.equal(await loginField.evaluate(el => getComputedStyle(el).outlineStyle), 'none');
 await loginField.fill(access.email);
 await page.getByRole('button',{name:/continuar/i}).click();
 await page.locator('input[type=password]').fill(access.password);
 await page.getByRole('button',{name:'No soy un robot',exact:true}).click();
 await page.waitForTimeout(1700);
 await page.getByRole('button',{name:/iniciar sesión|ingresar|entrar/i}).click();
 await page.getByRole('navigation',{name:'Módulos de Casa Tahona'}).waitFor({timeout:20000});
 const navigation = page.getByRole('navigation', {name: 'Módulos de Casa Tahona'});

 const membershipQuery = '**/rest/v1/branch_memberships?*';
 let releaseSession;
 const pendingSession = new Promise(resolve => { releaseSession = resolve; });
 const holdSession = async route => {
  await pendingSession;
  await route.continue();
 };
 await page.route(membershipQuery, holdSession);
 try {
  await page.reload({waitUntil: 'domcontentloaded'});
  const sidebarSkeleton = page.locator('.ui-sidebar[aria-hidden="true"]');
  const headerSkeleton = page.locator('.ui-topbar[aria-hidden="true"]');
  await sidebarSkeleton.waitFor({state: 'visible'});
  await headerSkeleton.waitFor({state: 'visible'});
  const moduleSkeleton = page.getByRole('status').filter({hasText: 'Cargando Casa Tahona…'});
  await moduleSkeleton.waitFor();
  const sidebarSize = await sidebarSkeleton.boundingBox();
  const headerSize = await headerSkeleton.boundingBox();
  assert.ok(sidebarSize.height >= 999 && headerSize.x >= sidebarSize.width - 1, 'El skeleton inicial conserva la geometría de la aplicación');
  assert.ok((await moduleSkeleton.boundingBox()).width >= headerSize.width - 64, 'El skeleton usa todo el ancho disponible');
  await page.screenshot({path:'docs/sdd/screenshots/inicio-cargando.png'});

  await page.setViewportSize({width:375,height:812});
  await sidebarSkeleton.waitFor({state: 'hidden'});
  await headerSkeleton.waitFor({state: 'visible'});
  assert.equal((await headerSkeleton.boundingBox()).x, 0);
  await page.setViewportSize({width:1440,height:1000});
 } finally {
  releaseSession();
 }
 await navigation.waitFor();
 await page.unroute(membershipQuery, holdSession);

 const sidebar = await navigation.elementHandle();
 const header = await page.getByRole('banner').elementHandle();
 const assertPersistentLayout = async () => {
  assert.ok(await sidebar.evaluate(node => node.isConnected), 'El menú permanece montado');
  assert.ok(await header.evaluate(node => node.isConnected), 'La barra superior permanece montada');
 };
 for(const route of ['ventas','compras','productos','consumo','inventario','clientes','reportes','corte-personalizado','campanas','auditorias']){
  const link = navigation.locator(`a[href="/vinos/${route}"]`);
  if (route === 'productos') {
    // Hold the real catalog query so the loading state stays on screen for inspection.
    const productQuery = '**/rest/v1/products?*';
    let releaseQuery;
    const pendingQuery = new Promise(resolve => { releaseQuery = resolve; });
    const holdCatalog = async request => {
      await pendingQuery;
      await request.continue();
    };
    await page.route(productQuery, holdCatalog);
    try {
      await link.click();
      const skeleton = page.getByRole('status').filter({hasText: 'Cargando productos…'});
      await skeleton.waitFor({state: 'visible'});
      assert.equal(await skeleton.locator('svg').count(), 0, 'El skeleton no contiene un spinner');
      assert.equal(await skeleton.locator('.sr-only').textContent(), 'Cargando productos…');
      assert.ok(await skeleton.locator('.ui-skeleton-row').count() > 1, 'El skeleton anticipa filas del catálogo');
      await assertPersistentLayout();
      await page.screenshot({path:'docs/sdd/screenshots/productos-cargando.png'});
    } finally {
      releaseQuery();
    }
    await page.getByRole('status').filter({hasText: 'Cargando productos…'}).waitFor({state: 'hidden'});
    await page.unroute(productQuery, holdCatalog);
  } else if (route !== 'ventas') {
    await link.click();
  }
  await page.waitForURL(`**/vinos/${route}`);
  await link.and(navigation.locator('[aria-current="page"]')).waitFor();
  await assertPersistentLayout();
  if (route === 'productos') {
    const trigger = page.getByRole('button', {name: 'Nuevo producto', exact: true});
    await trigger.click();
    const dialog = page.getByRole('dialog', {name: 'Nuevo producto', exact: true});
    await dialog.getByLabel('Nombre *', {exact: true}).click();
    await assertSingleFocus(dialog.getByLabel('Nombre *', {exact: true}));
    await page.keyboard.press('Tab');
    await assertSingleFocus(dialog.locator('select:focus'));
    await dialog.getByRole('button', {name: 'Crear producto', exact: true}).click();
    await dialog.getByText('El nombre es obligatorio.', {exact: true}).waitFor();
    const invalidField = dialog.getByLabel('Nombre *', {exact: true});
    assert.ok(await invalidField.evaluate(node => node === document.activeElement));
    await assertSingleFocus(invalidField);
    assert.equal(await invalidField.evaluate(node => getComputedStyle(node).outlineColor), 'rgb(185, 28, 60)');
    await dialog.getByRole('button', {name: 'Cerrar', exact: true}).click();
    assert.ok(await trigger.evaluate(node => node === document.activeElement));
  }
  await page.waitForTimeout(route==='reportes'?1800:700);
  const workspace = await page.locator('main').evaluate(main => {
   const bottom = main.getBoundingClientRect().bottom - parseFloat(getComputedStyle(main).paddingBottom);
   const panels = [...main.querySelectorAll('.ui-fill, .ui-work-grid')];
   return { bottom, panelBottom: Math.max(...panels.map(panel => panel.getBoundingClientRect().bottom)) };
  });
  assert.ok(workspace.panelBottom >= workspace.bottom - 1, `${route}: la superficie principal alcanza el final del área de trabajo`);
  if (route === 'ventas') {
   const checkout = await page.getByRole('button', {name: 'Continuar a cobro'}).boundingBox();
   assert.ok(checkout.y + checkout.height >= workspace.bottom - 20, 'El cobro queda al pie del carrito');
  }
  await page.screenshot({path:`docs/sdd/screenshots/${route}.png`,fullPage:true});
  results.push({route,status:'rendered'});
 }
 await page.goBack();
 await page.waitForURL('**/vinos/campanas');
 await navigation.locator('a[aria-current="page"][href="/vinos/campanas"]').waitFor();
 await assertPersistentLayout();
 await page.goForward();
 await page.waitForURL('**/vinos/auditorias');
 await navigation.locator('a[aria-current="page"][href="/vinos/auditorias"]').waitFor();
 await assertPersistentLayout();
 const settingsLink = navigation.locator('a[href="/configuracion"]');
 await settingsLink.click();
 await page.waitForURL('**/configuracion');
 await assertPersistentLayout();
 const settings = page.getByRole('navigation', {name: 'Secciones de configuración'});
 await page.getByRole('button', {name: 'Nueva sucursal'}).click();
 const branch = page.getByRole('dialog', {name: 'Nueva sucursal'});
 const code = branch.getByLabel('Código de sucursal');
 await code.fill('YUR-02');
 assert.ok(await code.evaluate(field => field.checkValidity()));
 await code.fill('!invalid');
 assert.equal(await code.evaluate(field => field.validity.patternMismatch), true);
 await branch.getByRole('button', {name: 'Cerrar', exact: true}).click();
 await settings.getByRole('button', {name: 'Roles y permisos'}).click();
 await page.getByRole('button', {name: 'Nuevo rol'}).click();
 const role = page.getByRole('dialog', {name: 'Nuevo rol'});
 const sales = role.getByRole('group', {name: 'Caja / Venta'});
 await sales.getByRole('checkbox', {name: 'Registrar ventas'}).check();
 assert.ok(await sales.getByRole('checkbox', {name: 'Consultar', exact: true}).isChecked());
 await sales.getByRole('checkbox', {name: 'Consultar', exact: true}).uncheck();
 assert.equal(await sales.getByRole('checkbox', {name: 'Registrar ventas'}).isChecked(), false);
 await page.screenshot({path:'docs/sdd/screenshots/configuracion-permisos.png'});
 await role.getByRole('button', {name: 'Cerrar', exact: true}).click();
 await settings.getByRole('button', {name: 'Empleados'}).click();
 await page.getByRole('table').getByText('Tu cuenta').waitFor();
 await settings.getByRole('button', {name: 'Actividad'}).click();
 assert.equal(await settings.getByRole('button', {name: 'Actividad'}).getAttribute('aria-pressed'), 'true');
 await settings.getByRole('button', {name: 'Sucursales'}).click();
 await page.getByRole('table').getByText('Actual', {exact: true}).waitFor();
 await page.screenshot({path:'docs/sdd/screenshots/configuracion.png'});
 results.push({route:'configuracion',status:'rendered'});
 await page.setViewportSize({width:375,height:812});
 await page.getByRole('button',{name:'Abrir menú',exact:true}).click();
 await page.getByRole('navigation',{name:'Módulos de Casa Tahona'}).waitFor();
 await page.screenshot({path:'docs/sdd/screenshots/mobile.png'});
 await page.keyboard.press('Escape');
 assert.equal(await page.getByRole('button',{name:'Abrir menú',exact:true}).getAttribute('aria-expanded'),'false');
 results.push({route:'mobile-navigation',status:'rendered'});
 writeFileSync('docs/sdd/browser-verification.json',JSON.stringify({date:new Date().toISOString(),results,errors,responses},null,2));
 assert.deepEqual(errors,[],'Sin errores JavaScript en las pantallas');
 assert.deepEqual(responses,[],'Sin fallos de contratos Supabase al renderizar');
 console.log(`${results.length} pantallas y navegación verificadas en Chrome.`);
} catch(e) {await page.screenshot({path:'docs/sdd/screenshots/failure.png',fullPage:true});writeFileSync('docs/sdd/browser-verification.json',JSON.stringify({results,errors,responses,error:e.message},null,2));throw e;}
finally {await browser.close();}
