import { Node, Edge } from 'reactflow';
import { ChevronDown, DollarSign, Users, TrendingUp, ShoppingCart, Zap, Download, FileText, FileDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Play } from 'lucide-react';
import { formatNumber } from '@/lib/utils';
import { AnimatedNumber } from './AnimatedNumber';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { FixedExpense } from '@/types/expense';
import { Checkbox } from './ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { toast } from 'sonner';

interface SimulationResultsProps {
  nodes: Node[];
  edges: Edge[];
  onSimulate: () => void;
  currentNodes?: Node[];
  currentEdges?: Edge[];
  clientId?: string;
}

export const SimulationResults = ({ nodes, edges, onSimulate, currentNodes, currentEdges, clientId }: SimulationResultsProps) => {
  const [openSections, setOpenSections] = useState({
    traffic: true,
    funnel: true,
    productPerformance: true,
    products: true,
    adspend: true,
    summary: true,
  });
  
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>([]);
  const [selectedExpenses, setSelectedExpenses] = useState<Set<string>>(new Set());

  // Load fixed expenses
  useEffect(() => {
    const loadFixedExpenses = async () => {
      if (!clientId) return;

      const { data, error } = await supabase
        .from('fixed_expenses')
        .select('*')
        .eq('client_id', clientId);

      if (error) {
        console.error('Error loading fixed expenses:', error);
        return;
      }

      if (data) {
        const mappedExpenses: FixedExpense[] = data.map(e => ({
          id: e.id,
          user_id: e.user_id,
          client_id: e.client_id,
          name: e.name,
          category: e.category as any,
          expense_type: e.expense_type as any,
          expenseType: e.expense_type as any,
          amount: e.amount,
          recurrence_frequency: e.recurrence_frequency as any,
          recurrenceFrequency: e.recurrence_frequency as any,
          product_ids: e.product_ids || [],
          productIds: e.product_ids || [],
          created_at: e.created_at,
          updated_at: e.updated_at,
        }));
        setFixedExpenses(mappedExpenses);
        // Initialize all expenses as selected
        setSelectedExpenses(new Set(mappedExpenses.map(e => e.id)));
      }
    };

    loadFixedExpenses();
  }, [clientId]);

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleToggleExpense = (expenseId: string) => {
    setSelectedExpenses(prev => {
      const newSet = new Set(prev);
      if (newSet.has(expenseId)) {
        newSet.delete(expenseId);
      } else {
        newSet.add(expenseId);
      }
      return newSet;
    });
  };

  const handleSimulate = () => {
    setIsAnimating(true);
    setAnimationKey(prev => prev + 1);
    onSimulate();
    setTimeout(() => setIsAnimating(false), 2000);
  };

  const COLORS = {
    primary: 'hsl(217, 91%, 60%)',
    secondary: 'hsl(142, 76%, 36%)',
    accent: 'hsl(262, 83%, 58%)',
    warning: 'hsl(45, 93%, 47%)',
    success: 'hsl(142, 76%, 46%)',
    muted: 'hsl(220, 13%, 91%)',
  };

  const calculateResults = () => {
    let totalInvestment = 0;
    let totalLeads = 0;
    let totalRevenue = 0;
    let totalSales = 0;
    let totalCashCollected = 0;
    let totalPendingInstallments = 0;

    const trafficNodes = nodes.filter(n => n.data.type === 'traffic');
    
    trafficNodes.forEach(node => {
      const data = node.data;
      const isAds = data.sourceType === 'meta-ads' || data.sourceType === 'google-ads';
      
      if (isAds && data.cpm && data.impressions) {
        totalInvestment += (data.impressions * data.cpm) / 1000;
      }
    });

    trafficNodes.forEach(node => {
      const data = node.data;
      totalLeads += data.leads || 0;
    });

    // Calculate sales, revenue, and PIF metrics from sale nodes (sale, closer, checkout)
    const saleNodes = nodes.filter(n => 
      n.data.type === 'funnel' && 
      (n.data.elementType === 'sale' || n.data.elementType === 'closer' || n.data.elementType === 'checkout')
    );
    saleNodes.forEach(node => {
      totalSales += node.data.leadsOut || 0;
      totalRevenue += node.data.revenue || 0;
      totalCashCollected += node.data.cashCollected || 0;
      totalPendingInstallments += node.data.pendingInstallments || 0;
    });

    // Calculate monthly fixed expenses (only selected ones)
    let totalFixedExpenses = 0;
    fixedExpenses.forEach(expense => {
      // Skip if not selected
      if (!selectedExpenses.has(expense.id)) {
        return;
      }
      
      if (expense.expense_type === 'one_time') {
        // One-time expenses are not included in monthly calculations
        return;
      }
      
      // For recurring expenses, convert to monthly amount
      let monthlyAmount = expense.amount;
      if (expense.recurrence_frequency === 'quarterly') {
        monthlyAmount = expense.amount / 3;
      } else if (expense.recurrence_frequency === 'semi_annual') {
        monthlyAmount = expense.amount / 6;
      } else if (expense.recurrence_frequency === 'annual') {
        monthlyAmount = expense.amount / 12;
      }
      
      totalFixedExpenses += monthlyAmount;
    });

    const roas = totalInvestment > 0 ? (totalRevenue / totalInvestment) : 0;
    const roasCashCollected = totalInvestment > 0 ? (totalCashCollected / totalInvestment) : 0;
    const cpa = totalSales > 0 ? (totalInvestment / totalSales) : 0;
    const conversionRate = totalLeads > 0 ? ((totalSales / totalLeads) * 100) : 0;
    const netProfit = totalRevenue - totalInvestment - totalFixedExpenses;
    const cashRatio = totalRevenue > 0 ? ((totalCashCollected / totalRevenue) * 100) : 0;

    return {
      totalInvestment: totalInvestment.toFixed(2),
      totalLeads,
      totalSales,
      totalRevenue: totalRevenue.toFixed(2),
      totalCashCollected: totalCashCollected.toFixed(2),
      totalPendingInstallments: totalPendingInstallments.toFixed(2),
      cashRatio: cashRatio.toFixed(1),
      totalFixedExpenses: totalFixedExpenses.toFixed(2),
      netProfit: netProfit.toFixed(2),
      roas: roas.toFixed(2),
      roasCashCollected: roasCashCollected.toFixed(2),
      cpa: cpa.toFixed(2),
      conversionRate: conversionRate.toFixed(2),
    };
  };

  const results = calculateResults();
  const trafficNodes = nodes.filter(n => n.data.type === 'traffic');
  const funnelNodes = nodes.filter(n => n.data.type === 'funnel' && n.data.elementType !== 'sale' && n.data.elementType !== 'closer' && n.data.elementType !== 'checkout');
  const conditionalNodes = nodes.filter(n => n.data.type === 'conditional');
  const saleNodes = nodes.filter(n => 
    n.data.type === 'funnel' && 
    (n.data.elementType === 'sale' || n.data.elementType === 'closer' || n.data.elementType === 'checkout')
  );
  
  const hasData = (currentNodes || nodes).length > 0;
  
  // Calculate adspend breakdown by source
  const adspendBySource: { [key: string]: { label: string; investment: number; impressions: number; cpm: number } } = {};
  trafficNodes.forEach(node => {
    const data = node.data;
    const isAds = data.sourceType === 'meta-ads' || data.sourceType === 'google-ads';
    
    if (isAds && data.cpm && data.impressions) {
      const investment = (data.impressions * data.cpm) / 1000;
      adspendBySource[node.id] = {
        label: data.label,
        investment,
        impressions: data.impressions,
        cpm: data.cpm
      };
    }
  });
  
  // Calculate product revenues grouped by product
  const productRevenues: { [key: string]: { name: string; price: number; cost: number; sales: number; revenue: number; deliveryCost: number; margin: number } } = {};
  saleNodes.forEach(node => {
    if (node.data.productId) {
      const sales = node.data.leadsOut || 0;
      const revenue = node.data.revenue || 0;
      
      if (!productRevenues[node.data.productId]) {
        // Find product details from the products array passed to the node
        const product = node.data.products?.find((p: any) => p.id === node.data.productId);
        const deliveryCost = (product?.cost || 0) * sales;
        const margin = revenue - deliveryCost;
        
        productRevenues[node.data.productId] = {
          name: product?.name || 'Producto',
          price: product?.price || 0,
          cost: product?.cost || 0,
          sales: 0,
          revenue: 0,
          deliveryCost: 0,
          margin: 0
        };
      }
      const product = node.data.products?.find((p: any) => p.id === node.data.productId);
      const deliveryCost = (product?.cost || 0) * sales;
      
      productRevenues[node.data.productId].sales += sales;
      productRevenues[node.data.productId].revenue += revenue;
      productRevenues[node.data.productId].deliveryCost += deliveryCost;
      productRevenues[node.data.productId].margin += (revenue - deliveryCost);
    }
  });
  
  // Debug logs
  console.log('🔍 Debug Rendimiento de Productos:');
  console.log('- saleNodes:', saleNodes.length);
  console.log('- productRevenues:', Object.keys(productRevenues).length);
  console.log('- productRevenues data:', productRevenues);

  // Generate Markdown report
  const generateMarkdownReport = () => {
    const date = new Date().toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    let markdown = `# Reporte de Simulación\n\n`;
    markdown += `**Fecha:** ${date}\n\n`;
    markdown += `---\n\n`;
    
    // Summary metrics
    markdown += `## Resumen General\n\n`;
    markdown += `| Métrica | Valor |\n`;
    markdown += `|---------|-------|\n`;
    markdown += `| Total Leads | ${results.totalLeads} |\n`;
    markdown += `| Total Ventas | ${results.totalSales} |\n`;
    markdown += `| Tasa de Conversión | ${results.conversionRate}% |\n`;
    markdown += `| Total Inversión (Adspend) | $${results.totalInvestment} |\n`;
    markdown += `| Facturación Total | $${results.totalRevenue} |\n`;
    markdown += `| Cash Collected | $${results.totalCashCollected} |\n`;
    markdown += `| Cuotas Pendientes | $${results.totalPendingInstallments} |\n`;
    markdown += `| ROAS | ${results.roas}x |\n`;
    markdown += `| ROAS Cash Collected | ${results.roasCashCollected}x |\n`;
    markdown += `| CPA (Costo por Adquisición) | $${results.cpa} |\n`;
    markdown += `| Costos Fijos Mensuales | $${results.totalFixedExpenses} |\n`;
    markdown += `| Ganancia Neta | $${results.netProfit} |\n\n`;
    
    // Traffic sources
    if (trafficNodes.length > 0) {
      markdown += `## Fuentes de Tráfico\n\n`;
      markdown += `| Fuente | Leads | CPM | Impresiones | Inversión |\n`;
      markdown += `|--------|-------|-----|-------------|----------|\n`;
      trafficNodes.forEach(node => {
        const data = node.data;
        const isAds = data.sourceType === 'meta-ads' || data.sourceType === 'google-ads';
        const investment = isAds && data.cpm && data.impressions 
          ? ((data.impressions * data.cpm) / 1000).toFixed(2) 
          : '-';
        markdown += `| ${data.label || 'Sin nombre'} | ${data.leads || 0} | $${data.cpm || '-'} | ${data.impressions || '-'} | $${investment} |\n`;
      });
      markdown += `\n`;
    }

    // Funnel elements
    if (funnelNodes.length > 0 || conditionalNodes.length > 0) {
      markdown += `## Elementos del Embudo\n\n`;
      
      if (funnelNodes.length > 0) {
        markdown += `### Conversión\n\n`;
        markdown += `| Elemento | Tipo | Leads Entrada | Leads Salida | Conversión |\n`;
        markdown += `|----------|------|---------------|--------------|------------|\n`;
        funnelNodes.forEach(node => {
          const data = node.data;
          const leadsIn = data.leadsIn || 0;
          const leadsOut = data.leadsOut || 0;
          const conversion = leadsIn > 0 ? ((leadsOut / leadsIn) * 100).toFixed(1) : '0';
          markdown += `| ${data.customName || data.label || 'Sin nombre'} | ${data.elementType} | ${leadsIn} | ${leadsOut} | ${conversion}% |\n`;
        });
        markdown += `\n`;
      }
      
      if (conditionalNodes.length > 0) {
        markdown += `### Condicionales\n\n`;
        conditionalNodes.forEach(node => {
          const data = node.data;
          const leadsIn = data.leadsIn || 0;
          const options = data.options || [];
          
          markdown += `**${data.customName || data.label}**\n`;
          if (data.question) {
            markdown += `> "${data.question}"\n`;
          }
          markdown += `\n- Leads Entrantes: ${leadsIn}\n`;
          options.forEach((opt: any) => {
            const leadsForOption = Math.round((leadsIn * opt.percentage) / 100);
            markdown += `- ${opt.label}: ${leadsForOption} (${opt.percentage}%)\n`;
          });
          markdown += `\n`;
        });
      }
    }

    // Sale elements
    if (saleNodes.length > 0) {
      markdown += `## Puntos de Venta\n\n`;
      markdown += `| Elemento | Tipo | Leads Entrada | Ventas | Conversión | Facturación |\n`;
      markdown += `|----------|------|---------------|--------|------------|-------------|\n`;
      saleNodes.forEach(node => {
        const data = node.data;
        const leadsIn = data.leadsIn || 0;
        const leadsOut = data.leadsOut || 0;
        const revenue = data.revenue || 0;
        const conversion = leadsIn > 0 ? ((leadsOut / leadsIn) * 100).toFixed(1) : '0';
        markdown += `| ${data.label || 'Sin nombre'} | ${data.elementType} | ${leadsIn} | ${leadsOut} | ${conversion}% | $${formatNumber(revenue, 2)} |\n`;
      });
      markdown += `\n`;
    }
    
    // Products
    if (Object.keys(productRevenues).length > 0) {
      markdown += `## Rendimiento por Producto\n\n`;
      markdown += `| Producto | Ventas | Precio | Facturación | Costo Entrega | Margen |\n`;
      markdown += `|----------|--------|--------|-------------|---------------|--------|\n`;
      Object.entries(productRevenues).forEach(([id, data]) => {
        markdown += `| ${data.name} | ${data.sales} | $${formatNumber(data.price, 2)} | $${formatNumber(data.revenue, 2)} | $${formatNumber(data.deliveryCost, 2)} | $${formatNumber(data.margin, 2)} |\n`;
      });
      markdown += `\n`;
    }
    
    // Fixed expenses
    const recurringExpenses = fixedExpenses.filter(e => e.expense_type === 'recurring' && selectedExpenses.has(e.id));
    if (recurringExpenses.length > 0) {
      markdown += `## Costos Fijos Mensuales\n\n`;
      markdown += `| Nombre | Categoría | Monto |\n`;
      markdown += `|--------|-----------|-------|\n`;
      recurringExpenses.forEach(expense => {
        let monthlyAmount = expense.amount;
        if (expense.recurrence_frequency === 'quarterly') monthlyAmount = expense.amount / 3;
        else if (expense.recurrence_frequency === 'semi_annual') monthlyAmount = expense.amount / 6;
        else if (expense.recurrence_frequency === 'annual') monthlyAmount = expense.amount / 12;
        markdown += `| ${expense.name} | ${expense.category} | $${formatNumber(monthlyAmount, 2)} |\n`;
      });
      markdown += `\n`;
    }
    
    markdown += `---\n\n`;
    markdown += `*Reporte generado automáticamente*\n`;
    
    return markdown;
  };

  const handleExportMarkdown = () => {
    const markdown = generateMarkdownReport();
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-simulacion-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Reporte Markdown descargado');
  };

  const handleExportPDF = () => {
    const date = new Date().toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const recurringExpenses = fixedExpenses.filter(e => e.expense_type === 'recurring' && selectedExpenses.has(e.id));

    let html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Reporte de Simulación</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
      padding: 40px; 
      color: #1a1a1a;
      line-height: 1.5;
    }
    h1 { 
      text-align: center; 
      color: #1e3a5f; 
      font-size: 24px; 
      margin-bottom: 8px;
    }
    .date { 
      text-align: center; 
      color: #666; 
      font-size: 12px; 
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 2px solid #3b82f6;
    }
    h2 { 
      color: #1e3a5f; 
      font-size: 16px; 
      margin: 25px 0 12px 0;
      padding-bottom: 6px;
      border-bottom: 1px solid #e5e7eb;
    }
    table { 
      width: 100%; 
      border-collapse: collapse; 
      margin-bottom: 20px;
      font-size: 12px;
    }
    th, td { 
      border: 1px solid #d1d5db; 
      padding: 10px 12px; 
      text-align: left; 
    }
    th { 
      background: #f3f4f6; 
      font-weight: 600; 
      color: #374151;
    }
    tr:nth-child(even) td { background: #fafafa; }
    .positive { color: #059669; font-weight: 600; }
    .negative { color: #dc2626; font-weight: 600; }
    .metric-value { font-weight: 600; }
    .footer { 
      margin-top: 40px; 
      text-align: center; 
      font-size: 10px; 
      color: #9ca3af;
      padding-top: 15px;
      border-top: 1px solid #e5e7eb;
    }
  </style>
</head>
<body>
  <h1>Reporte de Simulación</h1>
  <p class="date">Generado el ${date}</p>

  <h2>Resumen General</h2>
  <table>
    <thead>
      <tr><th>Métrica</th><th>Valor</th></tr>
    </thead>
    <tbody>
      <tr><td>Total Leads</td><td class="metric-value">${formatNumber(results.totalLeads, 0)}</td></tr>
      <tr><td>Total Ventas</td><td class="metric-value">${formatNumber(results.totalSales, 0)}</td></tr>
      <tr><td>Tasa de Conversión</td><td class="metric-value">${results.conversionRate}%</td></tr>
      <tr><td>Total Inversión (Adspend)</td><td class="metric-value">$${formatNumber(parseFloat(results.totalInvestment), 2)}</td></tr>
      <tr><td>Facturación Total</td><td class="metric-value">$${formatNumber(parseFloat(results.totalRevenue), 2)}</td></tr>
      <tr><td>Cash Collected</td><td class="metric-value">$${formatNumber(parseFloat(results.totalCashCollected), 2)}</td></tr>
      <tr><td>Cuotas Pendientes (PIF)</td><td class="metric-value">$${formatNumber(parseFloat(results.totalPendingInstallments), 2)}</td></tr>
      <tr><td>ROAS</td><td class="metric-value">${results.roas}x</td></tr>
      <tr><td>ROAS Cash Collected</td><td class="metric-value">${results.roasCashCollected}x</td></tr>
      <tr><td>CPA (Costo por Adquisición)</td><td class="metric-value">$${formatNumber(parseFloat(results.cpa), 2)}</td></tr>
      <tr><td>Costos Fijos Mensuales</td><td class="metric-value">$${formatNumber(parseFloat(results.totalFixedExpenses), 2)}</td></tr>
      <tr><td>Ganancia Neta</td><td class="${parseFloat(results.netProfit) >= 0 ? 'positive' : 'negative'}">${parseFloat(results.netProfit) >= 0 ? '+' : ''}$${formatNumber(parseFloat(results.netProfit), 2)}</td></tr>
    </tbody>
  </table>`;

    // Traffic sources
    if (trafficNodes.length > 0) {
      html += `
  <h2>Fuentes de Tráfico</h2>
  <table>
    <thead>
      <tr><th>Fuente</th><th>Leads</th><th>CPM</th><th>Impresiones</th><th>Inversión</th></tr>
    </thead>
    <tbody>`;
      trafficNodes.forEach(node => {
        const data = node.data;
        const isAds = data.sourceType === 'meta-ads' || data.sourceType === 'google-ads';
        const investment = isAds && data.cpm && data.impressions 
          ? formatNumber((data.impressions * data.cpm) / 1000, 2)
          : '-';
        html += `
      <tr>
        <td>${data.label || 'Sin nombre'}</td>
        <td>${formatNumber(data.leads || 0, 0)}</td>
        <td>${data.cpm ? '$' + formatNumber(data.cpm, 2) : '-'}</td>
        <td>${data.impressions ? formatNumber(data.impressions, 0) : '-'}</td>
        <td>${investment !== '-' ? '$' + investment : '-'}</td>
      </tr>`;
      });
      html += `
    </tbody>
  </table>`;
    }

    // Funnel elements
    if (funnelNodes.length > 0) {
      html += `
  <h2>Elementos del Embudo</h2>
  <table>
    <thead>
      <tr><th>Elemento</th><th>Tipo</th><th>Leads Entrada</th><th>Leads Salida</th><th>Conversión</th></tr>
    </thead>
    <tbody>`;
      funnelNodes.forEach(node => {
        const data = node.data;
        const leadsIn = data.leadsIn || 0;
        const leadsOut = data.leadsOut || 0;
        const conversion = leadsIn > 0 ? ((leadsOut / leadsIn) * 100).toFixed(1) : '0';
        const elementTypeLabels: Record<string, string> = {
          'landing': 'Landing Page',
          'vsl': 'VSL',
          'webinar': 'Webinar',
          'call': 'Llamada',
          'whatsapp': 'WhatsApp',
          'email': 'Email',
          'form': 'Formulario',
          'quiz': 'Quiz',
          'booking': 'Booking',
          'application': 'Aplicación',
          'content': 'Contenido',
          'community': 'Comunidad'
        };
        html += `
      <tr>
        <td>${data.label || 'Sin nombre'}</td>
        <td>${elementTypeLabels[data.elementType] || data.elementType}</td>
        <td>${formatNumber(leadsIn, 0)}</td>
        <td>${formatNumber(leadsOut, 0)}</td>
        <td>${conversion}%</td>
      </tr>`;
      });
      html += `
    </tbody>
  </table>`;
    }

    // Sale elements
    if (saleNodes.length > 0) {
      html += `
  <h2>Puntos de Venta</h2>
  <table>
    <thead>
      <tr><th>Elemento</th><th>Tipo</th><th>Leads Entrada</th><th>Ventas</th><th>Conversión</th><th>Facturación</th></tr>
    </thead>
    <tbody>`;
      saleNodes.forEach(node => {
        const data = node.data;
        const leadsIn = data.leadsIn || 0;
        const leadsOut = data.leadsOut || 0;
        const revenue = data.revenue || 0;
        const conversion = leadsIn > 0 ? ((leadsOut / leadsIn) * 100).toFixed(1) : '0';
        const elementTypeLabels: Record<string, string> = {
          'sale': 'Venta',
          'closer': 'Closer',
          'checkout': 'Checkout'
        };
        html += `
      <tr>
        <td>${data.label || 'Sin nombre'}</td>
        <td>${elementTypeLabels[data.elementType] || data.elementType}</td>
        <td>${formatNumber(leadsIn, 0)}</td>
        <td>${formatNumber(leadsOut, 0)}</td>
        <td>${conversion}%</td>
        <td>$${formatNumber(revenue, 2)}</td>
      </tr>`;
      });
      html += `
    </tbody>
  </table>`;
    }

    // Products
    if (Object.keys(productRevenues).length > 0) {
      html += `
  <h2>Rendimiento por Producto</h2>
  <table>
    <thead>
      <tr><th>Producto</th><th>Ventas</th><th>Precio</th><th>Facturación</th><th>Costo Entrega</th><th>Margen</th></tr>
    </thead>
    <tbody>`;
      Object.entries(productRevenues).forEach(([id, data]) => {
        html += `
      <tr>
        <td>${data.name}</td>
        <td>${formatNumber(data.sales, 0)}</td>
        <td>$${formatNumber(data.price, 2)}</td>
        <td>$${formatNumber(data.revenue, 2)}</td>
        <td>$${formatNumber(data.deliveryCost, 2)}</td>
        <td class="${data.margin >= 0 ? 'positive' : 'negative'}">$${formatNumber(data.margin, 2)}</td>
      </tr>`;
      });
      html += `
    </tbody>
  </table>`;
    }

    // Fixed expenses
    if (recurringExpenses.length > 0) {
      html += `
  <h2>Costos Fijos Mensuales</h2>
  <table>
    <thead>
      <tr><th>Nombre</th><th>Categoría</th><th>Frecuencia</th><th>Monto Mensual</th></tr>
    </thead>
    <tbody>`;
      recurringExpenses.forEach(expense => {
        let monthlyAmount = expense.amount;
        const freqLabels: Record<string, string> = {
          'monthly': 'Mensual',
          'quarterly': 'Trimestral',
          'semi_annual': 'Semestral',
          'annual': 'Anual'
        };
        if (expense.recurrence_frequency === 'quarterly') monthlyAmount = expense.amount / 3;
        else if (expense.recurrence_frequency === 'semi_annual') monthlyAmount = expense.amount / 6;
        else if (expense.recurrence_frequency === 'annual') monthlyAmount = expense.amount / 12;
        html += `
      <tr>
        <td>${expense.name}</td>
        <td>${expense.category}</td>
        <td>${freqLabels[expense.recurrence_frequency || 'monthly'] || expense.recurrence_frequency}</td>
        <td>$${formatNumber(monthlyAmount, 2)}</td>
      </tr>`;
      });
      html += `
    </tbody>
  </table>`;
    }

    html += `
  <p class="footer">Reporte generado automáticamente • Simulación de Marketing</p>
</body>
</html>`;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.print();
      };
    }
    toast.success('Documento listo para imprimir como PDF');
  };

  return (
    <div className="h-full flex flex-col bg-muted/30 print:bg-white print-container" data-print-container>
      {/* Print-only Header */}
      <div className="hidden print:block print-report-header">
        <h1>Reporte de Simulación</h1>
        <p className="print-date">
          Generado el {new Date().toLocaleDateString('es-ES', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
      </div>

      {/* Screen Header - Hidden in print */}
      <div className="p-4 border-b border-border bg-card flex items-center justify-between print:hidden">
        <div>
          <h2 className="text-lg font-bold">Resultados</h2>
          <p className="text-xs text-muted-foreground">
            {hasData ? 'Métricas de simulación' : 'Agrega elementos y simula'}
          </p>
        </div>
        {hasData && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportMarkdown} className="gap-2 cursor-pointer">
                <FileText className="h-4 w-4" />
                Exportar Markdown
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportPDF} className="gap-2 cursor-pointer">
                <FileDown className="h-4 w-4" />
                Exportar PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 print:overflow-visible print:p-0">
        {hasData && (
          <>
            {/* Traffic Sources Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('traffic')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.traffic ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">Fuentes de Tráfico</span>
                </div>
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  {trafficNodes.length}
                </span>
              </button>
              
              {openSections.traffic && (
                <div className="p-3 space-y-3 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-2">Leads Generados</p>
                  
                  {/* Pie Chart */}
                  {trafficNodes.length > 0 && (
                    <div className="h-48 animate-fade-in">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={trafficNodes.map(node => ({
                              name: node.data.label,
                              value: node.data.leads || 0
                            }))}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={60}
                            fill="#8884d8"
                            dataKey="value"
                            animationBegin={0}
                            animationDuration={1500}
                          >
                            {trafficNodes.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index % Object.values(COLORS).length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                  
                  {trafficNodes.map(node => (
                    <div key={node.id} className="flex justify-between text-sm py-1">
                      <span className="text-muted-foreground">{node.data.label}</span>
                      <AnimatedNumber 
                        key={`${animationKey}-${node.id}`}
                        value={node.data.leads || 0} 
                        className="font-semibold"
                      />
                    </div>
                  ))}
                  <div className="flex justify-between text-sm pt-2 border-t border-border mt-2">
                    <span className="font-semibold text-yellow-500">Total</span>
                    <AnimatedNumber 
                      key={`${animationKey}-total-leads`}
                      value={results.totalLeads} 
                      className="font-bold text-yellow-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Funnel Elements Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('funnel')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.funnel ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">Elementos del Embudo</span>
                </div>
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  {funnelNodes.length + conditionalNodes.length}
                </span>
              </button>
              
              {openSections.funnel && (
                <div className="p-3 space-y-3 border-t border-border">
                  {/* Funnel Nodes */}
                  {funnelNodes.map(node => (
                    <div key={node.id} className="space-y-1">
                      <p className="text-sm font-medium">{node.data.customName || node.data.label}</p>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Leads Entrantes</span>
                        <span className="font-semibold">{formatNumber(node.data.leadsIn || 0)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-green-500">Convertidos</span>
                        <span className="font-semibold text-green-500">{formatNumber(node.data.leadsOut || 0)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-red-500">No convertidos</span>
                        <span className="font-semibold text-red-500">{formatNumber(node.data.leadsNotConverted || 0)}</span>
                      </div>
                      <div className="flex justify-between text-xs pt-1 border-t border-border/50">
                        <span className="text-muted-foreground">Tasa conversión</span>
                        <span className="font-semibold">{node.data.conversionRate || 0}%</span>
                      </div>
                    </div>
                  ))}
                  
                  {/* Conditional Nodes */}
                  {conditionalNodes.length > 0 && (
                    <>
                      {funnelNodes.length > 0 && <div className="border-t border-border my-2" />}
                      <p className="text-xs text-amber-500 font-medium mb-2">Condicionales</p>
                      {conditionalNodes.map(node => {
                        const options = node.data.options || [];
                        const leadsIn = node.data.leadsIn || 0;
                        
                        return (
                          <div key={node.id} className="space-y-1 pl-2 border-l-2 border-amber-500/50">
                            <p className="text-sm font-medium text-amber-600">{node.data.customName || node.data.label}</p>
                            {node.data.question && (
                              <p className="text-xs text-muted-foreground italic">"{node.data.question}"</p>
                            )}
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">Leads Entrantes</span>
                              <span className="font-semibold">{formatNumber(leadsIn)}</span>
                            </div>
                            {options.map((option: any) => {
                              const leadsForOption = Math.round((leadsIn * option.percentage) / 100);
                              return (
                                <div key={option.id} className="flex justify-between text-xs ml-2">
                                  <span className="text-amber-500">→ {option.label}</span>
                                  <span className="font-semibold text-amber-500">
                                    {formatNumber(leadsForOption)} ({option.percentage}%)
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Product Performance Section - NEW */}
            {saleNodes.length > 0 && Object.keys(productRevenues).length > 0 && (
              <div className="bg-card rounded-lg border border-border">
                <button
                  onClick={() => toggleSection('productPerformance')}
                  className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSections.productPerformance ? '' : '-rotate-90'}`} />
                    <span className="font-semibold text-sm">Rendimiento de Productos</span>
                  </div>
                  <span className="text-xs bg-purple-500/10 text-purple-500 px-2 py-1 rounded">
                    {Object.keys(productRevenues).length}
                  </span>
                </button>
                
                {openSections.productPerformance && (
                  <div className="p-3 space-y-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2">Análisis de Facturación y Costos</p>
                    
                    {Object.entries(productRevenues).map(([id, data]) => (
                      <div key={id} className="space-y-2 pb-3 border-b border-border/50 last:border-0">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-semibold text-sm">{data.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatNumber(data.sales)} ventas
                          </span>
                        </div>
                        
                        {/* Facturación */}
                        <div className="flex justify-between text-xs">
                          <span className="text-green-500">💰 Facturación</span>
                          <AnimatedNumber 
                            key={`${animationKey}-revenue-${id}`}
                            value={data.revenue}
                            decimals={2}
                            prefix="$"
                            className="font-semibold text-green-500"
                          />
                        </div>
                        
                        {/* Costo de Entrega */}
                        <div className="flex justify-between text-xs">
                          <span className="text-red-500">📦 Costo de Entrega</span>
                          <AnimatedNumber 
                            key={`${animationKey}-delivery-${id}`}
                            value={data.deliveryCost}
                            decimals={2}
                            prefix="$"
                            className="font-semibold text-red-500"
                          />
                        </div>
                        
                        {/* Detalle de costo unitario */}
                        <div className="flex justify-between text-xs text-muted-foreground ml-4">
                          <span>Costo unitario: ${formatNumber(data.cost, 2)}</span>
                          <span>{formatNumber(data.sales)} × ${formatNumber(data.cost, 2)}</span>
                        </div>
                        
                        {/* Margen de Contribución */}
                        <div className="flex justify-between text-xs pt-2 border-t border-border/30">
                          <span className="font-medium text-primary">💎 Margen de Contribución</span>
                          <AnimatedNumber 
                            key={`${animationKey}-margin-${id}`}
                            value={data.margin}
                            decimals={2}
                            prefix="$"
                            className={`font-bold ${data.margin >= 0 ? 'text-primary' : 'text-red-500'}`}
                          />
                        </div>
                        
                        {/* Margen % */}
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Margen (%)</span>
                          <span className="font-semibold">
                            {data.revenue > 0 ? formatNumber((data.margin / data.revenue) * 100, 1) : '0'}%
                          </span>
                        </div>
                      </div>
                    ))}
                    
                    {/* Totales */}
                    <div className="pt-3 border-t-2 border-border space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-green-500">Total Facturación</span>
                        <AnimatedNumber 
                          key={`${animationKey}-total-product-revenue`}
                          value={Object.values(productRevenues).reduce((sum, p) => sum + p.revenue, 0)}
                          decimals={2}
                          prefix="$"
                          className="font-bold text-green-500"
                        />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-red-500">Total Costos de Entrega</span>
                        <AnimatedNumber 
                          key={`${animationKey}-total-delivery`}
                          value={Object.values(productRevenues).reduce((sum, p) => sum + p.deliveryCost, 0)}
                          decimals={2}
                          prefix="$"
                          className="font-bold text-red-500"
                        />
                      </div>
                      <div className="flex justify-between text-sm pt-2 border-t border-border">
                        <span className="font-semibold text-primary">Margen Total</span>
                        <AnimatedNumber 
                          key={`${animationKey}-total-margin`}
                          value={Object.values(productRevenues).reduce((sum, p) => sum + p.margin, 0)}
                          decimals={2}
                          prefix="$"
                          className="font-bold text-primary"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}


            {/* CAC Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('summary')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">CAC</span>
                </div>
              </button>
              
              {openSections.summary && (
                <div className="p-3 space-y-3 border-t border-border">
                  <div className="flex items-center gap-2 p-2 bg-primary/5 rounded animate-scale-in">
                    <DollarSign className="h-4 w-4 text-primary" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Costo por Adquisición</p>
                      <AnimatedNumber 
                        key={`${animationKey}-cpa`}
                        value={parseFloat(results.cpa)}
                        decimals={2}
                        prefix="$"
                        className="text-lg font-bold text-primary"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ROAS Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('summary')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">ROAS</span>
                </div>
              </button>
              
              {openSections.summary && (
                <div className="p-3 space-y-3 border-t border-border">
                  <div className="flex items-center gap-2 p-2 bg-green-500/5 rounded animate-scale-in">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Retorno de Inversión Publicitaria</p>
                      <AnimatedNumber 
                        key={`${animationKey}-roas`}
                        value={parseFloat(results.roas)}
                        decimals={2}
                        suffix="x"
                        className="text-lg font-bold text-green-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* COSTOS FIJOS Section */}
            {fixedExpenses.filter(e => e.expense_type === 'recurring').length > 0 && (
              <div className="bg-card rounded-lg border border-border">
                <button
                  onClick={() => toggleSection('summary')}
                  className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                    <span className="font-semibold text-sm">Costos Fijos del Negocio</span>
                  </div>
                  <span className="text-xs bg-red-500/10 text-red-500 px-2 py-1 rounded">
                    {selectedExpenses.size}/{fixedExpenses.filter(e => e.expense_type === 'recurring').length}
                  </span>
                </button>
                
                {openSections.summary && (
                  <div className="p-3 space-y-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2">Gastos Mensuales Recurrentes</p>
                    
                    {fixedExpenses
                      .filter(expense => expense.expense_type === 'recurring')
                      .map(expense => {
                        let monthlyAmount = expense.amount;
                        if (expense.recurrence_frequency === 'quarterly') {
                          monthlyAmount = expense.amount / 3;
                        } else if (expense.recurrence_frequency === 'semi_annual') {
                          monthlyAmount = expense.amount / 6;
                        } else if (expense.recurrence_frequency === 'annual') {
                          monthlyAmount = expense.amount / 12;
                        }

                        const frequencyLabel = expense.recurrence_frequency === 'monthly' ? 'Mensual' :
                          expense.recurrence_frequency === 'quarterly' ? 'Trimestral' :
                          expense.recurrence_frequency === 'semi_annual' ? 'Semestral' : 'Anual';

                        const isSelected = selectedExpenses.has(expense.id);

                        return (
                          <div 
                            key={expense.id} 
                            className={`flex items-center gap-2 text-sm py-2 border-b border-border/30 last:border-0 transition-all ${
                              !isSelected ? 'opacity-70' : ''
                            }`}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => handleToggleExpense(expense.id)}
                              className="h-4 w-4"
                            />
                            <div className="flex-1 flex justify-between">
                              <div>
                                <span className={!isSelected ? 'text-muted-foreground/70' : 'text-muted-foreground'}>
                                  {expense.name}
                                </span>
                                <span className="text-xs text-muted-foreground/60 ml-2">({frequencyLabel})</span>
                              </div>
                              <AnimatedNumber 
                                key={`${animationKey}-expense-${expense.id}`}
                                value={monthlyAmount}
                                decimals={2}
                                prefix="$"
                                className={`font-semibold ${!isSelected ? 'text-muted-foreground' : 'text-red-500'}`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    
                    <div className="flex justify-between text-sm pt-2 border-t border-border">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-red-500">Total Mensual</span>
                        <span className="text-xs text-muted-foreground">
                          {selectedExpenses.size} de {fixedExpenses.filter(e => e.expense_type === 'recurring').length} gastos incluidos
                        </span>
                      </div>
                      <AnimatedNumber 
                        key={`${animationKey}-total-fixed-expenses`}
                        value={parseFloat(results.totalFixedExpenses)}
                        decimals={2}
                        prefix="$"
                        className="font-bold text-red-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* FACTURACIÓN Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('summary')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">Facturación</span>
                </div>
              </button>
              
              {openSections.summary && (
                <div className="p-3 space-y-3 border-t border-border">
                  <div className="flex items-center gap-2 p-2 bg-green-500/5 rounded animate-scale-in">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Facturación Total</p>
                      <AnimatedNumber 
                        key={`${animationKey}-summary-revenue`}
                        value={parseFloat(results.totalRevenue)}
                        decimals={2}
                        prefix="$"
                        className="text-lg font-bold text-green-500"
                      />
                    </div>
                  </div>

                  {/* Total Adspend */}
                  <div className="flex justify-between text-sm pt-2 border-t border-border/50">
                    <span className="text-red-500 flex items-center gap-1">
                      <DollarSign className="h-3 w-3" />
                      Total Adspend
                    </span>
                    <AnimatedNumber 
                      key={`${animationKey}-total-adspend`}
                      value={parseFloat(results.totalInvestment)}
                      decimals={2}
                      prefix="$"
                      className="font-semibold text-red-500"
                    />
                  </div>
                  
                  {/* ROAS metrics */}
                  <div className="space-y-2 pt-2 border-t border-border/50">
                    <div className="flex justify-between text-sm">
                      <span className="text-primary flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        ROAS
                      </span>
                      <AnimatedNumber 
                        key={`${animationKey}-roas`}
                        value={parseFloat(results.roas)}
                        decimals={2}
                        suffix="x"
                        className="font-semibold text-primary"
                      />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600 flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        ROAS Cash Collected
                      </span>
                      <AnimatedNumber 
                        key={`${animationKey}-roas-cash`}
                        value={parseFloat(results.roasCashCollected)}
                        decimals={2}
                        suffix="x"
                        className="font-semibold text-green-600"
                      />
                    </div>
                  </div>
                  
                  {/* Cash Collected metrics - only show if there are pending installments */}
                  {parseFloat(results.totalPendingInstallments) > 0 && (
                    <div className="space-y-2 pt-2 border-t border-border/50">
                      <div className="flex justify-between text-sm">
                        <span className="text-green-600 flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          Cash Collected
                        </span>
                        <AnimatedNumber 
                          key={`${animationKey}-cash-collected`}
                          value={parseFloat(results.totalCashCollected)}
                          decimals={2}
                          prefix="$"
                          className="font-semibold text-green-600"
                        />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-amber-500 flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          Cuotas Pendientes
                        </span>
                        <AnimatedNumber 
                          key={`${animationKey}-pending-installments`}
                          value={parseFloat(results.totalPendingInstallments)}
                          decimals={2}
                          prefix="$"
                          className="font-semibold text-amber-500"
                        />
                      </div>
                      <div className="flex justify-between text-xs pt-1 border-t border-border/30">
                        <span className="text-muted-foreground">Ratio Cash/Facturación</span>
                        <span className="font-semibold">{results.cashRatio}%</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* GANANCIA NETA Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('summary')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">Ganancia Neta</span>
                </div>
              </button>
              
              {openSections.summary && (
                <div className="p-3 space-y-3 border-t border-border">
                  {parseFloat(results.totalFixedExpenses) > 0 && (
                    <div className="flex justify-between text-sm pb-2 border-b border-border/50">
                      <span className="text-muted-foreground">Costos Fijos (Mensuales)</span>
                      <AnimatedNumber 
                        key={`${animationKey}-fixed-expenses`}
                        value={parseFloat(results.totalFixedExpenses)}
                        decimals={2}
                        prefix="-$"
                        className="font-semibold text-red-500"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2 p-2 bg-green-500/5 rounded animate-scale-in">
                    <DollarSign className="h-4 w-4 text-green-500" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Ganancia Neta</p>
                      <AnimatedNumber 
                        key={`${animationKey}-net-profit`}
                        value={parseFloat(results.netProfit)}
                        decimals={2}
                        prefix="$"
                        className="text-lg font-bold text-green-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Print-only Footer */}
      <div className="hidden print:block print-footer">
        <p>Reporte generado automáticamente • Simulación de Marketing</p>
      </div>

      {/* Fixed Simulate Button - Hidden in print */}
      <div className="p-4 border-t border-border bg-card print:hidden">
        <Button 
          onClick={handleSimulate} 
          className="w-full gap-2 relative overflow-hidden group"
          size="lg"
          disabled={!hasData || isAnimating}
        >
          <div className={`absolute inset-0 bg-gradient-to-r from-primary via-accent to-secondary opacity-0 group-hover:opacity-20 transition-opacity ${isAnimating ? 'animate-pulse' : ''}`} />
          {isAnimating ? (
            <>
              <Zap className="h-5 w-5 animate-pulse" />
              Calculando...
            </>
          ) : (
            <>
              <Play className="h-5 w-5" />
              Simular
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
