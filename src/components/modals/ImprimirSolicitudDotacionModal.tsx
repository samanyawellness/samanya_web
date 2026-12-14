import { fechaBogota } from '../../utils/fechas';
import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  X,
  Printer,
  Download,
  Share2,
  Mail,
  Copy,
  Check,
  FileText,
  Building2,
  User,
  Clock,
  Phone,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Laptop,
  Heart
} from 'lucide-react';
import { Residente, DotacionResidente, SedeCentro } from '../../types';

interface ImprimirSolicitudDotacionModalProps {
  isOpen: boolean;
  onClose: () => void;
  residente: Residente;
  articulos: DotacionResidente[];
  activeSede: SedeCentro;
}

export const ImprimirSolicitudDotacionModal: React.FC<ImprimirSolicitudDotacionModalProps> = ({
  isOpen,
  onClose,
  residente,
  articulos,
  activeSede
}) => {
  const { showAlert } = useAdmin();
  const [copiadoTexto, setCopiadoTexto] = useState(false);
  const [copiadoHTML, setCopiadoHTML] = useState(false);
  const [mostrarModalCorreo, setMostrarModalCorreo] = useState(false);
  const [toastMensaje, setToastMensaje] = useState<string | null>(null);

  const [telefonoDestino, setTelefonoDestino] = useState(
    residente.acudientes && residente.acudientes.length > 0 ? residente.acudientes[0].telefono : ''
  );
  const [correoDestino, setCorreoDestino] = useState(
    residente.acudientes && residente.acudientes.length > 0 ? residente.acudientes[0].email || '' : ''
  );

  if (!isOpen) return null;

  const hoy = new Date().toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const radicado = `REQ-DOT-${residente.codigoExpediente}-${fechaBogota().replace(/-/g, '')}`;
  const totalUnidades = articulos.reduce((acc, it) => acc + (it.cantidad || 1), 0);

  const mostrarToast = (msg: string) => {
    setToastMensaje(msg);
    setTimeout(() => setToastMensaje(null), 4000);
  };

  // Generar texto plano con viñetas para WhatsApp
  const generarTextoWhatsApp = () => {
    let msg = `*SAMANYA OS - SOLICITUD DE DOTACIÓN E INSUMOS*\n`;
    msg += `*Radicado:* ${radicado}\n`;
    msg += `*Residente:* ${residente.nombreCompleto}\n`;
    msg += `🆔 *Identificación:* ${residente.tipoIdentificacion} ${residente.identificacion}\n`;
    msg += `*Expediente:* ${residente.codigoExpediente}\n`;
    msg += `*Sede:* ${activeSede.nombre} - Hab. ${residente.habitacion} (Cama ${residente.cama})\n`;
    msg += `*Fecha:* ${hoy}\n\n`;

    msg += `*Estimada Familia y Acudientes:*\n`;
    msg += `Reciban un cordial y afectuoso saludo de parte de todo el equipo de ${activeSede.nombre}. Esperando que se encuentren muy bien, nos comunicamos con el compromiso de siempre hacia el bienestar, la comodidad y el cuidado integral de *${residente.nombreCompleto}*.\n\n`;
    msg += `Con el fin de mantener su dotación personal al día y brindarle la mayor dignidad y confort en sus actividades diarias, nos permitimos solicitarles amablemente su valiosa colaboración con el suministro o reposición de los artículos que relacionamos a continuación:\n\n`;

    msg += `*ARTÍCULOS SOLICITADOS (${articulos.length} ítems • ${totalUnidades} unidades):*\n`;

    articulos.forEach((art, idx) => {
      msg += `\n*${idx + 1}. ${art.nombreElemento}* (Cant: ${art.cantidad})\n`;
      msg += `   • Categoría: ${art.categoria}\n`;
      if (art.prioridad) msg += `   • Prioridad: ${art.prioridad}\n`;
      if (art.condicionEntrega) msg += `   • Estado: ${art.condicionEntrega}\n`;
      if (art.fechaRequerida) msg += `   • Fecha requerida: ${art.fechaRequerida}\n`;
      if (art.notas) msg += `   • Detalle: ${art.notas}\n`;
    });

    msg += `\nAgradecemos de todo corazón su confianza, cariño y apoyo constante con el cuidado de nuestro querido residente.\n\n`;
    msg += `*Atentamente,*\nAdministración y Cuidado Asistencial\n${activeSede.nombre} • Samanya OS`;
    return msg;
  };

  // Generar plantilla de Correo Electrónico HTML enriquecido con diseño idéntico al de pantalla y texto blanco garantizado
  const generarHTMLCorreo = () => {
    return `
<div style="max-width: 680px; margin: 0 auto; background-color: var(--color-card-bg); border: 2px solid #DEDBD1; border-radius: 16px; padding: 24px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; box-sizing: border-box; color: #292A24;">
  <!-- Membrete Requisición -->
  <table style="width: 100%; border-bottom: 2px solid #075158; padding-bottom: 12px; margin-bottom: 16px; border-collapse: collapse;">
    <tr>
      <td style="vertical-align: top; text-align: left;">
        <h3 style="margin: 0 0 4px 0; font-size: 16px; font-weight: 800; color: #075158; font-family: Georgia, serif; letter-spacing: -0.3px;">
          SAMANYA OS &bull; REQUISICI&Oacute;N DE DOTACI&Oacute;N
        </h3>
        <p style="margin: 0; font-size: 11px; font-weight: 700; color: #5C6058; text-transform: uppercase;">
          ${activeSede.nombre} &bull; Habitaci&oacute;n ${residente.habitacion} (Cama ${residente.cama})
        </p>
      </td>
      <td style="vertical-align: top; text-align: right; width: 230px;">
        <div style="display: inline-block; background-color: #F7F7F8; border: 1px solid #DEDBD1; border-radius: 6px; padding: 4px 8px; font-family: monospace; font-size: 11px; font-weight: 700; color: #075158;">
          ${radicado}
        </div>
        <div style="font-size: 10px; color: var(--color-text-sec); margin-top: 4px;">
          Fecha: ${hoy}
        </div>
      </td>
    </tr>
  </table>

  <!-- Ficha Informativa del Residente (4 Columnas) -->
  <table style="width: 100%; background-color: #FAF9F6; border: 1px solid #DEDBD1; border-radius: 12px; margin-bottom: 16px; border-collapse: separate; padding: 12px 14px;">
    <tr>
      <td style="width: 28%; vertical-align: top; padding: 2px 4px;">
        <span style="font-size: 9.5px; font-family: monospace; font-weight: 700; color: var(--color-text-sec); text-transform: uppercase; display: block; margin-bottom: 3px;">RESIDENTE</span>
        <strong style="font-size: 12.5px; color: #075158; display: block;">${residente.nombreCompleto}</strong>
      </td>
      <td style="width: 24%; vertical-align: top; padding: 2px 4px;">
        <span style="font-size: 9.5px; font-family: monospace; font-weight: 700; color: var(--color-text-sec); text-transform: uppercase; display: block; margin-bottom: 3px;">EXPEDIENTE</span>
        <strong style="font-size: 12.5px; color: #075158; display: block;">${residente.codigoExpediente}</strong>
      </td>
      <td style="width: 24%; vertical-align: top; padding: 2px 4px;">
        <span style="font-size: 9.5px; font-family: monospace; font-weight: 700; color: var(--color-text-sec); text-transform: uppercase; display: block; margin-bottom: 3px;">IDENTIFICACI&Oacute;N</span>
        <strong style="font-size: 12.5px; color: #075158; display: block;">${residente.tipoIdentificacion} ${residente.identificacion}</strong>
      </td>
      <td style="width: 24%; vertical-align: top; padding: 2px 4px;">
        <span style="font-size: 9.5px; font-family: monospace; font-weight: 700; color: var(--color-text-sec); text-transform: uppercase; display: block; margin-bottom: 3px;">MOVILIDAD</span>
        <strong style="font-size: 12.5px; color: #075158; display: block;">${residente.nivelMovilidad || 'Dependiente Total'}</strong>
      </td>
    </tr>
  </table>

  <!-- Mensaje Amable y Cálido de Solicitud Formal -->
  <table style="width: 100%; background-color: #FAF9F6; border: 1px solid #DEDBD1; border-left: 6px solid #C68A3D; border-radius: 12px; margin-bottom: 20px; border-collapse: separate;">
    <tr>
      <td style="padding: 18px 24px 18px 32px; text-align: left;">
        <p style="margin: 0 0 10px 0; font-size: 13.5px; font-weight: bold; color: #075158; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          Estimada Familia y Acudientes:
        </p>
        <p style="margin: 0 0 10px 0; font-size: 12.5px; color: #3A3830; line-height: 1.6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          Reciban un cordial y afectuoso saludo de parte del equipo asistencial de <strong>${activeSede.nombre}</strong>. Esperamos que se encuentren muy bien.
        </p>
        <p style="margin: 0 0 10px 0; font-size: 12.5px; color: #3A3830; line-height: 1.6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          Con el compromiso permanente de brindar a <strong>${residente.nombreCompleto}</strong> la mayor comodidad, dignidad y bienestar en su d&iacute;a a d&iacute;a, nos permitimos solicitarles amablemente su colaboraci&oacute;n con el suministro o reposici&oacute;n de la dotaci&oacute;n personal que relacionamos a continuaci&oacute;n:
        </p>
        <p style="margin: 0; font-size: 11.5px; color: var(--color-text-sec); font-style: italic; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          Agradecemos de coraz&oacute;n su constante apoyo, confianza y compromiso de siempre con su cuidado integral.
        </p>
      </td>
    </tr>
  </table>

  <!-- Tabla de Artículos Solicitados (Encabezado con Letra Blanca Indestructible) -->
  <table style="width: 100%; border-collapse: collapse; border: 1px solid #DEDBD1; border-radius: 10px; overflow: hidden; margin-bottom: 16px;">
    <thead>
      <tr bgcolor="#075158" style="background-color: #075158;">
        <th bgcolor="#075158" style="background-color: #075158; color: var(--color-card-bg); padding: 12px 14px; font-size: 12px; font-weight: bold; text-align: center; width: 36px; border: none;">
          <font color="var(--color-card-bg)"><span style="color: var(--color-card-bg); font-weight: bold; font-size: 12px;"><b style="color: var(--color-card-bg);">#</b></span></font>
        </th>
        <th bgcolor="#075158" style="background-color: #075158; color: var(--color-card-bg); padding: 12px 14px; font-size: 12px; font-weight: bold; text-align: left; border: none;">
          <font color="var(--color-card-bg)"><span style="color: var(--color-card-bg); font-weight: bold; font-size: 12px;"><b style="color: var(--color-card-bg);">Art&iacute;culo Solicitado</b></span></font>
        </th>
        <th bgcolor="#075158" style="background-color: #075158; color: var(--color-card-bg); padding: 12px 14px; font-size: 12px; font-weight: bold; text-align: center; width: 75px; border: none;">
          <font color="var(--color-card-bg)"><span style="color: var(--color-card-bg); font-weight: bold; font-size: 12px;"><b style="color: var(--color-card-bg);">Cantidad</b></span></font>
        </th>
        <th bgcolor="#075158" style="background-color: #075158; color: var(--color-card-bg); padding: 12px 14px; font-size: 12px; font-weight: bold; text-align: left; border: none;">
          <font color="var(--color-card-bg)"><span style="color: var(--color-card-bg); font-weight: bold; font-size: 12px;"><b style="color: var(--color-card-bg);">Detalle / Especificaciones</b></span></font>
        </th>
        <th bgcolor="#075158" style="background-color: #075158; color: var(--color-card-bg); padding: 12px 14px; font-size: 12px; font-weight: bold; text-align: center; width: 95px; border: none;">
          <font color="var(--color-card-bg)"><span style="color: var(--color-card-bg); font-weight: bold; font-size: 12px;"><b style="color: var(--color-card-bg);">Estado</b></span></font>
        </th>
      </tr>
    </thead>
    <tbody>
      ${articulos.map((art, idx) => `
        <tr style="background-color: ${idx % 2 === 0 ? 'var(--color-card-bg)' : '#FAF9F6'}; border-bottom: 1px solid #EAE6DD;">
          <td style="padding: 11px 12px; font-size: 12px; font-weight: 700; color: #075158; text-align: center;">${idx + 1}</td>
          <td style="padding: 11px 12px; text-align: left;">
            <strong style="font-size: 12.5px; color: #075158; display: block;">${art.nombreElemento}</strong>
            <span style="font-size: 10px; color: var(--color-text-sec); display: block; margin-top: 2px;">${art.categoria}</span>
          </td>
          <td style="padding: 11px 12px; font-size: 13px; font-weight: 700; color: #075158; text-align: center;">
            ${art.cantidad}
          </td>
          <td style="padding: 11px 12px; font-size: 11px; color: #5C6058; text-align: left; line-height: 1.4;">
            <div>${art.notas || art.especificaciones || 'Estándar institucional'}</div>
            ${art.fechaRequerida ? `<div style="font-size: 10px; font-weight: 700; color: #9A5B12; margin-top: 3px;">Requerido para: ${art.fechaRequerida}</div>` : ''}
          </td>
          <td style="padding: 11px 12px; text-align: center;">
            <span style="display: inline-block; padding: 3px 10px; border-radius: 9999px; font-size: 10.5px; font-weight: 700; background-color: #EBF3FE; color: #1D64D8; border: 1px solid #C6DCFC;">
              ${art.estadoElemento}
            </span>
          </td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <!-- Pie institucional -->
  <div style="margin-top: 18px; padding-top: 12px; border-top: 1px solid #EAE6DD; font-size: 10px; color: var(--color-text-sec); text-align: center;">
    Documento oficial de requisici&oacute;n generado por <strong>Samanya OS</strong> &bull; Sistema de Gesti&oacute;n Residencial para el Cuidado del Adulto Mayor
  </div>
</div>
    `.trim();
  };

  // Copiar formato con diseño enriquecido (HTML) al portapapeles
  const handleCopiarHTML = async (silencioso = false) => {
    const html = generarHTMLCorreo();
    const plain = generarTextoWhatsApp().replace(/\*/g, '');
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        const htmlBlob = new Blob([html], { type: 'text/html' });
        const textBlob = new Blob([plain], { type: 'text/plain' });
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': htmlBlob,
            'text/plain': textBlob
          })
        ]);
      } else {
        await navigator.clipboard.writeText(plain);
      }
      setCopiadoHTML(true);
      setTimeout(() => setCopiadoHTML(false), 3000);
      if (!silencioso) {
        mostrarToast('¡Diseño gráfico con letra blanca copiado al portapapeles! Pégalo con Ctrl+V.');
      }
      return true;
    } catch {
      await navigator.clipboard.writeText(plain);
      setCopiadoHTML(true);
      setTimeout(() => setCopiadoHTML(false), 3000);
      if (!silencioso) {
        mostrarToast('¡Texto copiado al portapapeles!');
      }
      return false;
    }
  };

  // Copiar texto plano rápido
  const handleCopiarTexto = () => {
    navigator.clipboard.writeText(generarTextoWhatsApp());
    setCopiadoTexto(true);
    setTimeout(() => setCopiadoTexto(false), 2500);
    mostrarToast('¡Texto copiado al portapapeles!');
  };

  // Enviar a WhatsApp
  const handleEnviarWhatsApp = () => {
    const texto = encodeURIComponent(generarTextoWhatsApp());
    const telLimpio = telefonoDestino.replace(/\D/g, '');
    let url = '';
    if (telLimpio) {
      const codigoPais = telLimpio.length === 10 ? `57${telLimpio}` : telLimpio;
      url = `https://api.whatsapp.com/send?phone=${codigoPais}&text=${texto}`;
    } else {
      url = `https://api.whatsapp.com/send?text=${texto}`;
    }
    window.open(url, '_blank');
  };

  // 1. Descargar / Abrir archivo .EML (Abre Outlook con el diseño gráfico completo listo para enviar)
  const handleDescargarEML = () => {
    const html = generarHTMLCorreo();
    const asunto = `Requisición de Dotación - ${residente.nombreCompleto} (${residente.codigoExpediente}) - ${activeSede.nombre}`;
    const emlContent = [
      `From: Samanya OS <notificaciones@samanya.com>`,
      `To: ${correoDestino || ''}`,
      `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(asunto)))}?=`,
      `Date: ${new Date().toUTCString()}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/html; charset=utf-8`,
      `Content-Transfer-Encoding: 8bit`,
      ``,
      `<!DOCTYPE html>`,
      `<html>`,
      `<head>`,
      `<meta charset="utf-8">`,
      `<title>${asunto}</title>`,
      `</head>`,
      `<body style="margin: 0; padding: 20px; background-color: #F7F7F8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">`,
      html,
      `</body>`,
      `</html>`
    ].join('\r\n');

    const blob = new Blob([emlContent], { type: 'message/rfc822' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Requisicion_Dotacion_${residente.codigoExpediente}.eml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    mostrarToast('¡Archivo .eml generado! Ábrelo para enviar desde Outlook con la plantilla gráfica.');
  };

  // 2. Abrir en Gmail Web
  const handleAbrirGmail = async () => {
    await handleCopiarHTML(true);
    const asunto = encodeURIComponent(
      `Requisición de Dotación - ${residente.nombreCompleto} (${residente.codigoExpediente}) - ${activeSede.nombre}`
    );
    const dest = correoDestino ? encodeURIComponent(correoDestino) : '';
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${dest}&su=${asunto}`;
    window.open(url, '_blank');
    mostrarToast('Gmail abierto. ¡Solo pulsa Ctrl+V para pegar la tabla con el diseño de pantalla!');
  };

  // 3. Abrir en Outlook Web
  const handleAbrirOutlookWeb = async () => {
    await handleCopiarHTML(true);
    const asunto = encodeURIComponent(
      `Requisición de Dotación - ${residente.nombreCompleto} (${residente.codigoExpediente}) - ${activeSede.nombre}`
    );
    const dest = correoDestino ? encodeURIComponent(correoDestino) : '';
    const url = `https://outlook.office.com/mail/deeplink/compose?to=${dest}&subject=${asunto}`;
    window.open(url, '_blank');
    mostrarToast('Outlook Web abierto. ¡Pulsa Ctrl+V para pegar la requisición con diseño!');
  };

  // 4. Abrir Cliente Predeterminado (Mailto)
  const handleMailto = async () => {
    await handleCopiarHTML(true);
    const asunto = encodeURIComponent(
      `Requisición de Dotación - ${residente.nombreCompleto} (${residente.codigoExpediente}) - ${activeSede.nombre}`
    );
    const cuerpo = encodeURIComponent(
      `[SAMANYA OS - REQUISICIÓN DE DOTACIÓN]\n` +
      `Se ha copiado al portapapeles la solicitud con el diseño gráfico completo y texto en blanco.\n` +
      `Presione Ctrl+V (Pegar) en este correo para insertar la requisición oficial con la tabla y colores.\n\n` +
      generarTextoWhatsApp().replace(/\*/g, '')
    );
    const dest = correoDestino ? encodeURIComponent(correoDestino) : '';
    window.location.href = `mailto:${dest}?subject=${asunto}&body=${cuerpo}`;
  };

  // Imprimir documento formal optimizado para PDF
  const handleImprimirPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showAlert('Por favor habilite las ventanas emergentes (pop-ups) para generar el PDF.', 'Revise los datos', 'warning');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8" />
        <title>Solicitud_Dotacion_${residente.codigoExpediente}</title>
        <style>
          @page {
            size: letter portrait;
            margin: 18mm 15mm 20mm 15mm;
          }
          * {
            box-sizing: border-box;
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #292A24;
          }
          body {
            margin: 0;
            padding: 0;
            font-size: 11pt;
            background: #FFF;
          }
          .header-table {
            width: 100%;
            border-bottom: 2px solid #075158;
            padding-bottom: 12px;
            margin-bottom: 16px;
          }
          .title-area h1 {
            margin: 0;
            font-size: 16pt;
            color: #075158;
            font-weight: 700;
            letter-spacing: -0.5px;
          }
          .title-area p {
            margin: 3px 0 0 0;
            font-size: 9pt;
            color: var(--color-text-sec);
            text-transform: uppercase;
            font-weight: 600;
          }
          .radicado-badge {
            text-align: right;
            font-size: 9pt;
          }
          .radicado-badge .code {
            font-family: monospace;
            background: #F7F7F8;
            padding: 4px 8px;
            border: 1px solid #DEDBD1;
            border-radius: 4px;
            font-weight: bold;
            color: #075158;
            display: inline-block;
          }
          .info-grid {
            width: 100%;
            border: 1px solid #DEDBD1;
            border-collapse: collapse;
            margin-bottom: 16px;
            background: #FAF9F6;
          }
          .info-grid td {
            padding: 6px 10px;
            border: 1px solid #DEDBD1;
            font-size: 9.5pt;
          }
          .info-grid td.label {
            font-weight: bold;
            color: #5C6058;
            width: 25%;
            background: var(--color-surface-subtle);
          }
          .info-grid td.value {
            font-weight: 600;
            color: #075158;
          }
          .mensaje-calido-pdf {
            background-color: #FAF9F6;
            border: 1px solid #DEDBD1;
            border-left: 4px solid #075158;
            padding: 10px 14px;
            margin-bottom: 16px;
            font-size: 9.5pt;
            line-height: 1.45;
            border-radius: 4px;
          }
          .mensaje-calido-pdf p {
            margin: 0 0 5px 0;
          }
          .mensaje-calido-pdf p:last-child {
            margin-bottom: 0;
          }
          h2.section-title {
            font-size: 11pt;
            color: #075158;
            margin: 16px 0 8px 0;
            border-bottom: 1px solid #DEDBD1;
            padding-bottom: 4px;
          }
          table.items-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            margin-bottom: 24px;
          }
          table.items-table th {
            background-color: #075158 !important;
            color: var(--color-card-bg) !important;
            text-align: left;
            padding: 8px 10px;
            font-size: 9pt;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          table.items-table th font {
            color: var(--color-card-bg) !important;
          }
          table.items-table td {
            padding: 9px 10px;
            border-bottom: 1px solid #EAE6DD;
            font-size: 9.5pt;
          }
          table.items-table tr:nth-child(even) {
            background-color: #FAF9F6;
          }
          .badge-prioridad {
            font-size: 8pt;
            font-weight: bold;
            padding: 2px 6px;
            border-radius: 4px;
            display: inline-block;
          }
          .badge-alta {
            background-color: #FEF3F2;
            color: #B42318;
            border: 1px solid #FECDCA;
          }
          .badge-normal {
            background-color: #F8F9FC;
            color: #363F72;
            border: 1px solid #D5D9EB;
          }
          .signatures-table {
            width: 100%;
            margin-top: 40px;
            border-collapse: collapse;
          }
          .signatures-table td {
            width: 33.33%;
            padding: 0 15px;
            text-align: center;
          }
          .signature-line {
            border-top: 1px solid #075158;
            margin-top: 45px;
            padding-top: 6px;
            font-size: 8.5pt;
            color: #5C6058;
          }
          .signature-line strong {
            display: block;
            color: #075158;
            font-size: 9pt;
          }
          .footer-note {
            margin-top: 30px;
            padding-top: 12px;
            border-top: 1px dashed #DEDBD1;
            font-size: 8pt;
            color: var(--color-text-sec);
            text-align: center;
          }
        </style>
      </head>
      <body>
        <table class="header-table">
          <tr>
            <td class="title-area">
              <h1>SAMANYA OS • REQUISICIÓN DE DOTACIÓN</h1>
              <p>${activeSede.nombre} • Habitación ${residente.habitacion} (Cama ${residente.cama})</p>
            </td>
            <td class="radicado-badge">
              <span class="code">${radicado}</span>
              <div style="font-size: 8.5pt; color: var(--color-text-sec); margin-top: 4px;">Fecha: ${hoy}</div>
            </td>
          </tr>
        </table>

        <table class="info-grid">
          <tr>
            <td class="label">Residente:</td>
            <td class="value">${residente.nombreCompleto}</td>
            <td class="label">Expediente:</td>
            <td class="value">${residente.codigoExpediente}</td>
          </tr>
          <tr>
            <td class="label">Documento:</td>
            <td class="value">${residente.tipoIdentificacion} ${residente.identificacion}</td>
            <td class="label">Fecha Nacimiento / Edad:</td>
            <td class="value">${residente.fechaNacimiento || 'N/R'} (${residente.edad} años)</td>
          </tr>
          <tr>
            <td class="label">Nivel de Movilidad:</td>
            <td class="value">${residente.nivelMovilidad || 'No especificado'}</td>
            <td class="label">Dieta / Alertas:</td>
            <td class="value">${residente.tipoDieta || 'General'}</td>
          </tr>
        </table>

        <div class="mensaje-calido-pdf">
          <p><strong>Estimada Familia y Acudientes:</strong></p>
          <p>Reciban un cordial y afectuoso saludo de parte del equipo asistencial de <strong>${activeSede.nombre}</strong>. Con el compromiso permanente de brindarle a <strong>${residente.nombreCompleto}</strong> la mayor comodidad y bienestar integral en su estancia, nos permitimos solicitarles amablemente la reposición o suministro de la dotación requerida a continuación.</p>
          <p style="font-style: italic; color: var(--color-text-sec); font-size: 8.5pt;">Agradecemos de antemano su valiosa colaboración, apoyo constante y dedicación.</p>
        </div>

        <h2 class="section-title">Artículos y Elementos Solicitados (${articulos.length} ítems • ${totalUnidades} unidades)</h2>

        <table class="items-table">
          <thead>
            <tr>
              <th style="width: 30px;"><font color="var(--color-card-bg)">#</font></th>
              <th><font color="var(--color-card-bg)">Artículo Solicitado</font></th>
              <th style="width: 65px; text-align: center;"><font color="var(--color-card-bg)">Cantidad</font></th>
              <th style="width: 90px; text-align: center;"><font color="var(--color-card-bg)">Prioridad</font></th>
              <th><font color="var(--color-card-bg)">Especificaciones / Motivo</font></th>
              <th style="width: 100px; text-align: center;"><font color="var(--color-card-bg)">Requerido Para</font></th>
              <th style="width: 80px; text-align: center;"><font color="var(--color-card-bg)">Estado</font></th>
            </tr>
          </thead>
          <tbody>
            ${articulos
              .map(
                (art, index) => `
              <tr>
                <td style="font-weight: bold; text-align: center;">${index + 1}</td>
                <td>
                  <strong>${art.nombreElemento}</strong><br/>
                  <span style="font-size: 8pt; color: var(--color-text-sec);">${art.categoria}</span>
                </td>
                <td style="text-align: center; font-weight: bold; font-size: 10pt;">${art.cantidad}</td>
                <td style="text-align: center;">
                  <span class="badge-prioridad ${art.prioridad === 'Alta' ? 'badge-alta' : 'badge-normal'}">
                    ${art.prioridad || 'Normal'}
                  </span>
                </td>
                <td>
                  ${art.notas || art.especificaciones || 'Reposición periódica'}
                </td>
                <td style="text-align: center; font-size: 8.5pt;">
                  ${art.fechaRequerida || 'Inmediato'}
                </td>
                <td style="text-align: center; font-size: 8.5pt; font-weight: bold; color: #027A48;">
                  ${art.estadoElemento}
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <table class="signatures-table">
          <tr>
            <td>
              <div class="signature-line">
                <strong>Solicitado Por</strong>
                Administración / Enfermería
              </div>
            </td>
            <td>
              <div class="signature-line">
                <strong>Despachado / Aprobado Por</strong>
                Almacén y Suministros
              </div>
            </td>
            <td>
              <div class="signature-line">
                <strong>Recibido a Conformidad</strong>
                Residente / Acudiente
              </div>
            </td>
          </tr>
        </table>

        <div class="footer-note">
          Documento oficial expedido a través de <strong>Samanya OS</strong>. Este soporte garantiza la trazabilidad del inventario y la entrega oportuna de la dotación requerida.
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
              Imprimir y Compartir Solicitud de Dotación
            </h3>
            <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]">
              {articulos.length} ítem(s)
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notificación Toast Flotante */}
        {toastMensaje && (
          <div className="bg-[var(--color-primary-dark)] text-white px-4 py-2 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200 border-b border-transparent">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--color-success-text)]" />
              <span>{toastMensaje}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMensaje(null)}
              className="text-white/60 hover:text-white text-xs cursor-pointer"
            >
              
            </button>
          </div>
        )}

        {/* Cuerpo del Modal */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-6">
          {/* Barra de Acciones Principales */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* 1. Imprimir / Guardar como PDF */}
            <button
              type="button"
              onClick={handleImprimirPDF}
              className="flex items-center justify-center gap-2.5 p-3.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-2xl text-xs shadow-md transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[var(--color-accent)]" />
              <span>Imprimir / Guardar PDF</span>
            </button>

            {/* 2. Enviar por WhatsApp */}
            <button
              type="button"
              onClick={handleEnviarWhatsApp}
              className="flex items-center justify-center gap-2.5 p-3.5 bg-[var(--color-success-text)] hover:bg-[var(--color-success-text)] text-white font-bold rounded-2xl text-xs shadow-md transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Enviar por WhatsApp</span>
            </button>

            {/* 3. Enviar por Correo con Diseño Visual */}
            <button
              type="button"
              onClick={() => setMostrarModalCorreo(true)}
              className="flex items-center justify-center gap-2.5 p-3.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-2xl text-xs shadow-md transition-all cursor-pointer"
              title="Ver opciones para enviar por correo con el diseño de pantalla"
            >
              <Mail className="w-4 h-4" />
              <span>Enviar por Correo</span>
            </button>
          </div>

          {/* Destinatarios Rápidos (Familiar / Acudiente) */}
          <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
            <span className="text-xs font-bold text-[var(--color-primary-dark)] uppercase font-sans block">
              Destinatarios de Contacto para Envío Directo
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                  Número de Teléfono / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--color-text-sec)]" />
                  <input
                    type="text"
                    value={telefonoDestino}
                    onChange={(e) => setTelefonoDestino(e.target.value)}
                    placeholder="Ej. 3101234567"
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-primary-dark)] font-semibold focus:outline-none focus:border-[var(--color-primary-dark)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--color-text-sec)]" />
                  <input
                    type="email"
                    value={correoDestino}
                    onChange={(e) => setCorreoDestino(e.target.value)}
                    placeholder="familiar@ejemplo.com"
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-primary-dark)] font-semibold focus:outline-none focus:border-[var(--color-primary-dark)]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Vista Previa del Documento Formal (Idéntico a la Requisición) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-[var(--color-primary-dark)] uppercase font-sans flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                <span>Vista Previa del Documento Requisición</span>
              </span>

              <div className="flex items-center gap-3">
                {/* Botón Copiar Diseño para Correo (HTML) */}
                <button
                  type="button"
                  onClick={() => handleCopiarHTML(false)}
                  className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] cursor-pointer bg-white px-2.5 py-1 rounded-lg border border-[var(--color-primary)]/30 hover:border-[var(--color-primary)] shadow-2xs transition-all"
                  title="Copia la tabla y estilos idénticos a la pantalla para pegarlos con Ctrl+V en Gmail u Outlook"
                >
                  {copiadoHTML ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--color-success-text)]" />
                      <span className="text-[var(--color-success-text)]">¡Diseño Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                      <span>Copiar Formato Correo (Diseño Pantalla)</span>
                    </>
                  )}
                </button>

                {/* Botón Copiar Texto */}
                <button
                  type="button"
                  onClick={handleCopiarTexto}
                  className="flex items-center gap-1 text-[11px] font-bold text-[var(--color-pending-text)] hover:text-[#7d480a] cursor-pointer"
                >
                  {copiadoTexto ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--color-success-text)]" />
                      <span className="text-[var(--color-success-text)]">¡Texto Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar texto</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Hoja membretada en miniatura (Exacta a la pantalla) */}
            <div className="p-5 sm:p-6 bg-white rounded-2xl border-2 border-[var(--color-border)] shadow-xs space-y-4">
              {/* Membrete */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b-2 border-[var(--color-primary-dark)] gap-2">
                <div>
                  <h4 className="font-serif font-bold text-base text-[var(--color-primary-dark)]">
                    SAMANYA OS • REQUISICIÓN DE DOTACIÓN
                  </h4>
                  <p className="text-[11px] text-[var(--color-text-sec)] font-semibold uppercase">
                    {activeSede.nombre} • Habitación {residente.habitacion} (Cama {residente.cama})
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs font-sans font-bold px-2 py-0.5 rounded bg-[var(--color-page-bg)] border border-[var(--color-border)] text-[var(--color-primary-dark)]">
                    {radicado}
                  </span>
                  <div className="text-[10px] text-[var(--color-text-sec)] mt-0.5">Fecha: {hoy}</div>
                </div>
              </div>

              {/* Ficha Residente */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs p-3 bg-[#FAF9F6] rounded-xl border border-[var(--color-border)]">
                <div>
                  <span className="text-[10px] text-[var(--color-text-sec)] font-sans uppercase block">Residente</span>
                  <strong className="text-[var(--color-primary-dark)]">{residente.nombreCompleto}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--color-text-sec)] font-sans uppercase block">Expediente</span>
                  <strong className="text-[var(--color-primary-dark)]">{residente.codigoExpediente}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--color-text-sec)] font-sans uppercase block">Identificación</span>
                  <strong className="text-[var(--color-primary-dark)]">{residente.tipoIdentificacion} {residente.identificacion}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--color-text-sec)] font-sans uppercase block">Movilidad</span>
                  <strong className="text-[var(--color-primary-dark)]">{residente.nivelMovilidad || 'Dependiente Total'}</strong>
                </div>
              </div>

              {/* Mensaje Amable y Cálido de Solicitud Formal */}
              <div className="py-4.5 px-6 pl-9 bg-[#FAF9F6] border border-[var(--color-border)] border-l-6 border-l-[var(--color-accent)] rounded-2xl text-xs space-y-2 text-[var(--color-text-main)] shadow-2xs">
                <div className="flex items-center gap-1.5 font-bold text-sm text-[var(--color-primary-dark)]">
                  <Heart className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                  <span>Estimada Familia y Acudientes:</span>
                </div>
                <p className="text-[var(--color-text-sec)] leading-relaxed">
                  Reciban un cordial y afectuoso saludo de parte del equipo asistencial de <strong>{activeSede.nombre}</strong>. Esperamos que se encuentren muy bien.
                </p>
                <p className="text-[var(--color-text-sec)] leading-relaxed">
                  Con el compromiso permanente de brindar a <strong>{residente.nombreCompleto}</strong> la mayor comodidad, dignidad y bienestar en su día a día, nos permitimos solicitarles amablemente su valiosa colaboración con el suministro o reposición de la dotación personal detallada a continuación:
                </p>
                <p className="text-[11px] text-[var(--color-text-sec)] italic pt-0.5">
                  Agradecemos de corazón su constante apoyo, confianza y compromiso de siempre con su cuidado integral.
                </p>
              </div>

              {/* Tabla de Artículos Solicitados con Textos Blancos Forzados */}
              <div className="border border-[var(--color-border)] rounded-xl overflow-hidden">
                <table className="w-full text-xs" style={{ borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#075158', color: 'var(--color-card-bg)' }}>
                      <th style={{ backgroundColor: '#075158', color: 'var(--color-card-bg)', padding: '11px 12px' }} className="text-left font-bold">
                        <span style={{ color: 'var(--color-card-bg)', fontWeight: 'bold' }}>#</span>
                      </th>
                      <th style={{ backgroundColor: '#075158', color: 'var(--color-card-bg)', padding: '11px 12px' }} className="text-left font-bold">
                        <span style={{ color: 'var(--color-card-bg)', fontWeight: 'bold' }}>Artículo Solicitado</span>
                      </th>
                      <th style={{ backgroundColor: '#075158', color: 'var(--color-card-bg)', padding: '11px 12px' }} className="text-center font-bold">
                        <span style={{ color: 'var(--color-card-bg)', fontWeight: 'bold' }}>Cantidad</span>
                      </th>
                      <th style={{ backgroundColor: '#075158', color: 'var(--color-card-bg)', padding: '11px 12px' }} className="text-left font-bold">
                        <span style={{ color: 'var(--color-card-bg)', fontWeight: 'bold' }}>Detalle / Especificaciones</span>
                      </th>
                      <th style={{ backgroundColor: '#075158', color: 'var(--color-card-bg)', padding: '11px 12px' }} className="text-center font-bold">
                        <span style={{ color: 'var(--color-card-bg)', fontWeight: 'bold' }}>Estado</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE6DD]">
                    {articulos.map((art, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#FAF9F6]'}>
                        <td className="py-2.5 px-3 font-bold text-[var(--color-primary-dark)]">{idx + 1}</td>
                        <td className="py-2.5 px-3">
                          <strong className="text-[var(--color-primary-dark)] block">{art.nombreElemento}</strong>
                          <span className="text-[10px] text-[var(--color-text-sec)]">{art.categoria}</span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-sm text-[var(--color-primary-dark)]">
                          {art.cantidad}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--color-text-sec)]">
                          {art.notas || art.especificaciones || 'Motivo: Reposición por desgaste natural'}
                          {art.fechaRequerida && (
                            <div className="text-[10px] text-[var(--color-pending-text)] font-semibold mt-0.5">
                              Requerido para: {art.fechaRequerida}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EBF3FE] text-[var(--color-primary)] border border-[#C6DCFC]">
                            {art.estadoElemento}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-page-bg)] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs text-[var(--color-text-sec)] font-bold hover:bg-[#EAE6DD] rounded-xl transition-colors cursor-pointer"
          >
            Cerrar
          </button>

          <button
            type="button"
            onClick={handleImprimirPDF}
            className="flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[var(--color-accent)]" />
            <span>Imprimir / Descargar Requisición PDF</span>
          </button>
        </div>
      </div>

      {/* Modal / Diálogo Dedicado para Envío por Correo Electrónico con Diseño */}
      {mostrarModalCorreo && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60  animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
              <h4 className="font-serif text-base font-bold text-[var(--color-text-main)]">
                Envío de Requisición por Correo
              </h4>
              <button
                type="button"
                onClick={() => setMostrarModalCorreo(false)}
                className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Notificación explicativa */}
              <div className="p-3.5 bg-[#EBF3FE] border border-[#C6DCFC] rounded-2xl flex items-start gap-2.5 text-[var(--color-primary)]">
                <Sparkles className="w-4 h-4 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <p className="font-bold text-[12px]">
                    Diseño Institucional con Letra Blanca
                  </p>
                  <p className="text-[11px] text-[var(--color-text-main)]/80 leading-relaxed">
                    Al utilizar cualquiera de las opciones siguientes, el correo se genera con el mensaje formal y amable de apertura, la ficha del residente y la tabla con títulos en blanco brillante sobre fondo verde corporativo.
                  </p>
                </div>
              </div>

              {/* Destinatario y Asunto */}
              <div className="p-3.5 bg-[#FAF9F6] border border-[var(--color-border)] rounded-2xl space-y-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                    Correo Destinatario (Acudiente / Proveedor / Personal)
                  </label>
                  <input
                    type="email"
                    value={correoDestino}
                    onChange={(e) => setCorreoDestino(e.target.value)}
                    placeholder="ejemplo@correo.com"
                    className="w-full px-3 py-1.5 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-primary-dark)] font-semibold focus:outline-none focus:border-[var(--color-primary-dark)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                    Asunto del Mensaje
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={`Requisición de Dotación - ${residente.nombreCompleto} (${residente.codigoExpediente}) - ${activeSede.nombre}`}
                    className="w-full px-3 py-1.5 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-sec)] font-medium"
                  />
                </div>
              </div>

              {/* Métodos de Envío */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-[var(--color-primary-dark)] uppercase font-sans block">
                  Elige cómo deseas despachar el correo:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Opción 1: Abrir en Outlook con archivo .eml */}
                  <button
                    type="button"
                    onClick={handleDescargarEML}
                    className="p-3 bg-white hover:bg-[#FAF9F6] border-2 border-[var(--color-primary-dark)] rounded-2xl text-left transition-all cursor-pointer shadow-xs group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 font-bold text-[var(--color-primary-dark)] text-xs">
                        <Laptop className="w-4 h-4 text-[var(--color-accent)]" />
                        <span>Abrir en Outlook / Mail</span>
                      </div>
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 bg-[var(--color-primary-dark)] text-white rounded">
                        Recomendado
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--color-text-sec)]">
                      Abre directamente tu aplicación Outlook con el texto amable y la tabla con encabezados blancos ya insertados.
                    </p>
                  </button>

                  {/* Opción 2: Copiar Diseño para Pegar (Ctrl+V) */}
                  <button
                    type="button"
                    onClick={() => handleCopiarHTML(false)}
                    className="p-3 bg-white hover:bg-[#FAF9F6] border border-[var(--color-border)] hover:border-[var(--color-accent)] rounded-2xl text-left transition-all cursor-pointer shadow-xs"
                  >
                    <div className="flex items-center gap-1.5 font-bold text-[var(--color-primary-dark)] text-xs mb-1">
                      <Sparkles className="w-4 h-4 text-[var(--color-accent)]" />
                      <span>Copiar Diseño HTML (Ctrl+V)</span>
                    </div>
                    <p className="text-[11px] text-[var(--color-text-sec)]">
                      Copia la tabla visual con títulos en blanco y mensaje cálido para pegarla en cualquier correo con Ctrl+V.
                    </p>
                  </button>

                  {/* Opción 3: Abrir en Gmail Web */}
                  <button
                    type="button"
                    onClick={handleAbrirGmail}
                    className="p-3 bg-white hover:bg-[#FAF9F6] border border-[var(--color-border)] hover:border-[var(--color-primary-dark)] rounded-2xl text-left transition-all cursor-pointer shadow-xs"
                  >
                    <div className="flex items-center gap-1.5 font-bold text-[var(--color-primary-dark)] text-xs mb-1">
                      <ExternalLink className="w-4 h-4 text-[var(--color-alert-text)]" />
                      <span>Redactar en Gmail Web</span>
                    </div>
                    <p className="text-[11px] text-[var(--color-text-sec)]">
                      Abre Gmail con destinatario y asunto, y copia el diseño para pegarlo con Ctrl+V en el mensaje.
                    </p>
                  </button>

                  {/* Opción 4: Abrir en Outlook Web */}
                  <button
                    type="button"
                    onClick={handleAbrirOutlookWeb}
                    className="p-3 bg-white hover:bg-[#FAF9F6] border border-[var(--color-border)] hover:border-[var(--color-primary-dark)] rounded-2xl text-left transition-all cursor-pointer shadow-xs"
                  >
                    <div className="flex items-center gap-1.5 font-bold text-[var(--color-primary-dark)] text-xs mb-1">
                      <ExternalLink className="w-4 h-4 text-[var(--color-special-text)]" />
                      <span>Redactar en Outlook Web</span>
                    </div>
                    <p className="text-[11px] text-[var(--color-text-sec)]">
                      Abre Office 365 / Outlook Web y copia el diseño gráfico para pegarlo con Ctrl+V.
                    </p>
                  </button>
                </div>
              </div>

              {/* Botón Fallback Mailto */}
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={handleMailto}
                  className="text-[11px] text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] underline cursor-pointer"
                >
                  O abrir cliente de correo predeterminado del sistema (mailto)
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-page-bg)] flex items-center justify-end">
              <button
                type="button"
                onClick={() => setMostrarModalCorreo(false)}
                className="px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Listo / Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
