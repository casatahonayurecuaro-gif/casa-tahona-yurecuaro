import { ShoppingCart, Truck, Boxes, PackageCheck, ClipboardList, UsersRound, ChartNoAxesCombined, Receipt, Megaphone, Settings, ShieldCheck } from 'lucide-react';
import VinosPOSScreen from '../../components/Vinos/VinosPOSScreen';
import VinosPurchasesScreen from '../../components/Vinos/VinosPurchasesScreen';
import VinosProductsScreen from '../../components/Vinos/VinosProductsScreen';
import VinosConsumptionScreen from '../../components/Vinos/VinosConsumptionScreen';
import VinosPhysicalInventoryScreen from '../../components/Vinos/VinosPhysicalInventoryScreen';
import VinosCustomersScreen from '../../components/Vinos/VinosCustomersScreen';
import VinosReportsScreen from '../../components/Vinos/VinosReportsScreen';
import VinosCustomCutScreen from '../../components/Vinos/VinosCustomCutScreen';
import VinosCampaignsScreen from '../../components/Vinos/VinosCampaignsScreen';
import VinosAuditScreen from '../../components/Vinos/VinosAuditScreen';
import ConfigurationScreen from '../../components/Configuration/ConfigurationScreen';

export const modules = [
  { path: '/vinos/ventas', label: 'Caja / Venta', icon: ShoppingCart, component: VinosPOSScreen },
  { path: '/vinos/compras', label: 'Compras / Entradas', icon: Truck, component: VinosPurchasesScreen },
  { path: '/vinos/productos', label: 'Productos', icon: Boxes, component: VinosProductsScreen },
  { path: '/vinos/consumo', label: 'Consumo', icon: PackageCheck, component: VinosConsumptionScreen },
  { path: '/vinos/inventario', label: 'Inventario', icon: ClipboardList, component: VinosPhysicalInventoryScreen },
  { path: '/vinos/clientes', label: 'Clientes', icon: UsersRound, component: VinosCustomersScreen },
  { path: '/vinos/reportes', label: 'Reportes / CRM', icon: ChartNoAxesCombined, component: VinosReportsScreen },
  { path: '/vinos/corte-personalizado', label: 'Corte personalizado', icon: Receipt, component: VinosCustomCutScreen },
  { path: '/vinos/campanas', label: 'Campañas', icon: Megaphone, component: VinosCampaignsScreen },
  { path: '/vinos/auditorias', label: 'Auditorías', icon: ShieldCheck, component: VinosAuditScreen },
  { path: '/configuracion', label: 'Configuración', icon: Settings, component: ConfigurationScreen },
] as const;
