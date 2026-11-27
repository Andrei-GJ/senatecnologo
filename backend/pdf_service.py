# =========================================================================
# SERVICIO DE GENERACIÓN DE COMPROBANTES PDF (pdf_service.py)
# =========================================================================
# Genera comprobantes oficiales de citas clínicas con ReportLab.
# Sigue los estándares de Clean Code y buenas prácticas visuales.

from io import BytesIO
from xml.sax.saxutils import escape
from zoneinfo import ZoneInfo
import datetime

try:
    from reportlab.lib.pagesizes import letter, landscape
    from reportlab.platypus import (
        SimpleDocTemplate,
        Paragraph,
        Spacer,
        Table,
        TableStyle,
        HRFlowable,
        KeepTogether,
    )
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib import colors
    REPORTLAB_AVAILABLE = True
except ImportError:
    REPORTLAB_AVAILABLE = False


STATUS_LABELS = {
    "pending": "Pendiente de Confirmación",
    "confirmed": "Confirmada",
    "completed": "Atendida / Completada",
    "cancelled": "Cancelada",
}


def formatear_precio_cop(precio: float | None) -> str:
    """Formatea valores monetarios en pesos colombianos (COP)."""
    if precio is None:
        return "$0 COP"
    return f"${precio:,.0f} COP".replace(",", ".")


def generate_appointment_pdf(order) -> bytes:
    """Genera el contenido binario del comprobante PDF de una cita clínica."""
    if not REPORTLAB_AVAILABLE:
        # Fallback de respaldo si el entorno de ejecución no tiene reportlab instalado
        plain_content = (
            f"DENTAL BLANC - COMPROBANTE CLINICO OFICIAL\n"
            f"Folio Turno: #{order.id}\n"
            f"Paciente: {order.client.full_name if order.client else 'Paciente'}\n"
            f"Documento/Cedula: {order.client.cedula if order.client and order.client.cedula else 'No registrado'}\n"
            f"Tratamiento: {order.service.name if order.service else 'General'}\n"
            f"Fecha: {order.date} - Hora: {order.time}\n"
            f"Odontologo: {order.dentist.full_name if order.dentist else 'Asignado en recepcion'}\n"
            f"Tarifa: {formatear_precio_cop(order.service.price if order.service else 0)}\n"
            f"Estado: {STATUS_LABELS.get(order.status, order.status)}\n"
        )
        return plain_content.encode("utf-8")

    buffer = BytesIO()

    # Configuración del documento en tamaño carta con márgenes de 36pt (0.5 in)
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36,
    )

    styles = getSampleStyleSheet()

    # Paleta de colores institucionales de Dental Blanc
    c_primary = colors.HexColor("#0284C7")      # Sky 600
    c_primary_dark = colors.HexColor("#0369A1") # Sky 700
    c_slate_dark = colors.HexColor("#0F172A")   # Slate 900
    c_slate_body = colors.HexColor("#334155")   # Slate 700
    c_slate_light = colors.HexColor("#64748B")  # Slate 500
    c_bg_subtle = colors.HexColor("#F8FAFC")    # Slate 50
    c_border = colors.HexColor("#E2E8F0")       # Slate 200

    # Estilos tipográficos
    brand_style = ParagraphStyle(
        "BrandTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=20,
        leading=24,
        textColor=c_primary_dark,
    )

    brand_sub = ParagraphStyle(
        "BrandSub",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=c_slate_light,
    )

    doc_meta_style = ParagraphStyle(
        "DocMeta",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8,
        leading=12,
        alignment=2,  # Alineación a la derecha
        textColor=c_slate_body,
    )

    section_heading = ParagraphStyle(
        "SectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=15,
        textColor=c_primary_dark,
    )

    cell_label = ParagraphStyle(
        "CellLabel",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=12,
        textColor=c_slate_dark,
    )

    cell_value = ParagraphStyle(
        "CellValue",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=12,
        textColor=c_slate_body,
    )

    recommendation_item = ParagraphStyle(
        "RecItem",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12.5,
        textColor=c_slate_body,
    )

    footer_style = ParagraphStyle(
        "FooterNote",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7.5,
        leading=11,
        alignment=1,  # Centrado
        textColor=c_slate_light,
    )

    story = []

    # 1. ENCABEZADO INSTITUCIONAL
    fecha_emision = datetime.datetime.now().strftime("%d/%m/%Y %H:%M")
    folio = f"DB-{order.id:06d}"

    header_left = (
        f"<b>DENTAL BLANC</b><br/>"
        f"<font size='10' color='#0284C7'><b>Clínica Odontológica Especializada</b></font><br/>"
        f"<font size='7.5' color='#64748B'>NIT: 901.458.789-2 &bull; Habilitación Seccional de Salud No. 11001-09823</font>"
    )

    header_right = (
        f"<font size='11' color='#0369A1'><b>COMPROBANTE OFICIAL DE CITA</b></font><br/>"
        f"<b>Folio / Turno:</b> <font color='#0284C7'><b>#{folio}</b></font><br/>"
        f"<b>Fecha de Emisión:</b> {fecha_emision}"
    )

    header_table = Table(
        [
            [
                Paragraph(header_left, brand_style),
                Paragraph(header_right, doc_meta_style),
            ]
        ],
        colWidths=[330, 210],
    )
    header_table.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    story.append(header_table)
    story.append(
        HRFlowable(
            width="100%",
            thickness=1.5,
            color=c_primary,
            spaceBefore=4,
            spaceAfter=12,
        )
    )

    # 2. DATOS DEL PACIENTE
    story.append(Paragraph("DATOS DEL PACIENTE", section_heading))
    story.append(Spacer(1, 4))

    paciente_nombre = order.client.full_name if order.client else "No registrado"
    paciente_correo = order.client.email if order.client else "No registrado"
    paciente_cedula = (
        order.client.cedula
        if (order.client and order.client.cedula)
        else "No registrada"
    )

    datos_paciente = [
        [
            Paragraph("Nombre Completo:", cell_label),
            Paragraph(paciente_nombre, cell_value),
            Paragraph("Documento / Cédula:", cell_label),
            Paragraph(paciente_cedula, cell_value),
        ],
        [
            Paragraph("Correo Electrónico:", cell_label),
            Paragraph(paciente_correo, cell_value),
            Paragraph("ID Paciente:", cell_label),
            Paragraph(f"PAC-{order.client_id:04d}", cell_value),
        ],
    ]

    tabla_paciente = Table(datos_paciente, colWidths=[120, 150, 130, 140])
    tabla_paciente.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), c_bg_subtle),
                ("BOX", (0, 0), (-1, -1), 0.5, c_border),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, c_border),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(tabla_paciente)
    story.append(Spacer(1, 12))

    # 3. DETALLES DE LA CITA MÉDICA
    story.append(Paragraph("DETALLES DE LA CITA MÉDICA", section_heading))
    story.append(Spacer(1, 4))

    servicio_nombre = order.service.name if order.service else "Consulta General"
    servicio_precio = formatear_precio_cop(
        order.service.price if order.service else 0.0
    )
    fecha_cita = order.date.strftime("%d/%m/%Y") if order.date else "Por definir"
    hora_cita = (
        order.time.strftime("%I:%M %p") if order.time else "Por definir"
    )
    estado_texto = STATUS_LABELS.get(order.status, order.status.capitalize())

    datos_cita = [
        [
            Paragraph("Servicio / Tratamiento:", cell_label),
            Paragraph(f"<b>{servicio_nombre}</b>", cell_value),
            Paragraph("Valor Estimado:", cell_label),
            Paragraph(f"<b>{servicio_precio}</b>", cell_value),
        ],
        [
            Paragraph("Fecha de Consulta:", cell_label),
            Paragraph(fecha_cita, cell_value),
            Paragraph("Hora Programada:", cell_label),
            Paragraph(hora_cita, cell_value),
        ],
        [
            Paragraph("Estado de la Cita:", cell_label),
            Paragraph(
                f"<font color='#0284C7'><b>{estado_texto}</b></font>", cell_value
            ),
            Paragraph("Modalidad:", cell_label),
            Paragraph("Presencial - Sede Principal", cell_value),
        ],
    ]

    tabla_cita = Table(datos_cita, colWidths=[130, 140, 130, 140])
    tabla_cita.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), c_bg_subtle),
                ("BOX", (0, 0), (-1, -1), 0.5, c_border),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, c_border),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(tabla_cita)
    story.append(Spacer(1, 12))

    # 4. PROFESIONAL TRATANTE ASIGNADO
    story.append(Paragraph("PROFESIONAL TRATANTE ASIGNADO", section_heading))
    story.append(Spacer(1, 4))

    if order.dentist:
        profesional_nombre = f"Dr(a). {order.dentist.full_name}"
        profesional_correo = order.dentist.email
    else:
        profesional_nombre = "Por asignar"
        profesional_correo = "Recepción asignará al especialista disponible"

    datos_profesional = [
        [
            Paragraph("Odontólogo Responsable:", cell_label),
            Paragraph(f"<b>{profesional_nombre}</b>", cell_value),
            Paragraph("Contacto Profesional:", cell_label),
            Paragraph(profesional_correo, cell_value),
        ]
    ]

    tabla_profesional = Table(datos_profesional, colWidths=[140, 130, 130, 140])
    tabla_profesional.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), c_bg_subtle),
                ("BOX", (0, 0), (-1, -1), 0.5, c_border),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, c_border),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(tabla_profesional)
    story.append(Spacer(1, 14))

    # 5. RECOMENDACIONES PREVIAS A LA CONSULTA MÉDICA
    recomendaciones = [
        [
            Paragraph(
                "<b>1. Presentación anticipada:</b> Llegar a la sede de la clínica 10 a 15 minutos antes de la hora acordada para el proceso de ingreso en recepción.",
                recommendation_item,
            )
        ],
        [
            Paragraph(
                "<b>2. Documento de identidad:</b> Presentar documento de identidad original físico (Cédula de Ciudadanía, Tarjeta de Identidad o Cédula de Extranjería).",
                recommendation_item,
            )
        ],
        [
            Paragraph(
                "<b>3. Higiene oral:</b> Realizar un cepillado dental adecuado antes de acudir a la consulta médica odontológica.",
                recommendation_item,
            )
        ],
        [
            Paragraph(
                "<b>4. Exámenes e historial:</b> Si cuenta con radiografías panorámicas o periapicales recientes o historia clínica externa, presentarlas al odontólogo tratante.",
                recommendation_item,
            )
        ],
        [
            Paragraph(
                "<b>5. Política de cancelación:</b> Si no puede asistir, recuerde cancelar o reprogramar su cita con un mínimo de 24 horas de antelación para liberar el turno clínico.",
                recommendation_item,
            )
        ],
    ]

    tabla_recomendaciones = Table(recomendaciones, colWidths=[540])
    tabla_recomendaciones.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F0F9FF")),  # Sky 50
                ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#BAE6FD")),    # Sky 200
                ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E0F2FE")),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
            ]
        )
    )

    bloque_recomendaciones = KeepTogether(
        [
            Paragraph("RECOMENDACIONES PREVIAS A LA CONSULTA", section_heading),
            Spacer(1, 4),
            tabla_recomendaciones,
        ]
    )
    story.append(bloque_recomendaciones)
    story.append(Spacer(1, 18))

    # 6. PIE DE PÁGINA INSTITUCIONAL
    story.append(
        HRFlowable(
            width="100%",
            thickness=0.5,
            color=c_border,
            spaceBefore=0,
            spaceAfter=8,
        )
    )
    nota_pie = (
        "<b>Dental Blanc &bull; Especialistas en Salud y Estética Oral</b><br/>"
        "Sede Principal: Carrera 15 # 85-30, Bogotá D.C., Colombia &bull; PBX: (601) 745-0000 &bull; WhatsApp: +57 310 999 0000<br/>"
        "Portal de Pacientes: www.dentalblanc.com &bull; Comprobante digital verificado por el sistema asistencial de turnos"
    )
    story.append(Paragraph(nota_pie, footer_style))

    doc.build(story)
    return buffer.getvalue()


REPORT_STATUS_LABELS = {
    "pending": "Pendiente",
    "confirmed": "Confirmada",
    "completed": "Completada",
    "cancelled": "Cancelada",
}


def _esc(value) -> str:
    """Escapa texto dinamico para uso seguro dentro de Paragraph de ReportLab."""
    if value is None:
        return ""
    return escape(str(value))


def _format_report_date(value) -> str:
    """Formatea fechas date/datetime/ISO a DD/MM/YYYY."""
    if not value:
        return "Por definir"
    if isinstance(value, (datetime.date, datetime.datetime)):
        return value.strftime("%d/%m/%Y")
    text = str(value).strip()
    try:
        return datetime.date.fromisoformat(text[:10]).strftime("%d/%m/%Y")
    except ValueError:
        return text


def _format_report_time(value) -> str:
    """Formatea horas time/HH:MM:SS a formato legible HH:MM AM/PM."""
    if not value:
        return "Por definir"
    if isinstance(value, (datetime.time, datetime.datetime)):
        return value.strftime("%I:%M %p")
    text = str(value).strip()
    for fmt in ("%H:%M:%S", "%H:%M"):
        try:
            return datetime.datetime.strptime(text, fmt).strftime("%I:%M %p")
        except ValueError:
            continue
    return text


def _normalize_report_row(item) -> dict:
    """Normaliza una cita desde dict o modelo ORM Order a una estructura uniforme."""
    if isinstance(item, dict):
        return {
            "id": item.get("id", ""),
            "date": item.get("date"),
            "time": item.get("time"),
            "client_name": item.get("client_name") or "No registrado",
            "client_cedula": item.get("client_cedula") or "No registrada",
            "dentist_name": item.get("dentist_name") or "Por asignar",
            "service_name": item.get("service_name") or "Consulta General",
            "status": item.get("status") or "pending",
            "satisfaction_rating": item.get("satisfaction_rating"),
        }

    return {
        "id": getattr(item, "id", ""),
        "date": getattr(item, "date", None),
        "time": getattr(item, "time", None),
        "client_name": item.client.full_name if getattr(item, "client", None) else "No registrado",
        "client_cedula": (
            item.client.cedula
            if (getattr(item, "client", None) and item.client.cedula)
            else "No registrada"
        ),
        "dentist_name": item.dentist.full_name if getattr(item, "dentist", None) else "Por asignar",
        "service_name": item.service.name if getattr(item, "service", None) else "Consulta General",
        "status": getattr(item, "status", "pending") or "pending",
        "satisfaction_rating": getattr(item, "satisfaction_rating", None),
    }


def _extract_services_breakdown(rows: list[dict], stats_data: dict) -> list[dict]:
    """Obtiene el desglose por servicio desde stats_data o lo calcula desde las filas."""
    raw = stats_data.get("services_breakdown") if isinstance(stats_data, dict) else None
    if isinstance(raw, list) and raw:
        return raw

    total = len(rows)
    counts: dict[str, int] = {}
    for row in rows:
        name = row["service_name"] or "Consulta General"
        counts[name] = counts.get(name, 0) + 1

    breakdown = [
        {
            "service_name": name,
            "count": cnt,
            "percentage": round((cnt / total) * 100, 1) if total > 0 else 0.0,
        }
        for name, cnt in counts.items()
    ]
    breakdown.sort(key=lambda x: (-x["count"], x["service_name"]))
    return breakdown


def generate_appointments_summary_report_pdf(
    appointments_data,
    stats_data,
    start_date=None,
    end_date=None,
) -> bytes:
    """Genera el informe consolidado en PDF del total de citas agendadas para Administracion."""
    rows = [_normalize_report_row(item) for item in (appointments_data or [])]
    stats = stats_data if isinstance(stats_data, dict) else {}

    total = int(stats.get("total", len(rows)))
    pending = int(stats.get("pending", sum(1 for r in rows if r["status"] == "pending")))
    confirmed = int(stats.get("confirmed", sum(1 for r in rows if r["status"] == "confirmed")))
    completed = int(stats.get("completed", sum(1 for r in rows if r["status"] == "completed")))
    cancelled = int(stats.get("cancelled", sum(1 for r in rows if r["status"] == "cancelled")))

    avg_satisfaction = stats.get("average_satisfaction")
    rated_count = stats.get("rated_count")
    if avg_satisfaction is None and rated_count is None:
        ratings = [r["satisfaction_rating"] for r in rows if r["satisfaction_rating"] is not None]
        rated_count = len(ratings)
        avg_satisfaction = round(sum(ratings) / len(ratings), 2) if ratings else None
    else:
        rated_count = int(rated_count or 0)

    try:
        now_bogota = datetime.datetime.now(ZoneInfo("America/Bogota"))
    except Exception:
        now_bogota = datetime.datetime.now()
    fecha_emision = now_bogota.strftime("%d/%m/%Y %H:%M")

    if start_date and end_date:
        periodo_texto = f"{_format_report_date(start_date)} al {_format_report_date(end_date)}"
    elif start_date:
        periodo_texto = f"Desde {_format_report_date(start_date)}"
    elif end_date:
        periodo_texto = f"Hasta {_format_report_date(end_date)}"
    else:
        periodo_texto = "Consolidado historico completo"

    status_filter = stats.get("status_filter")
    estado_filtro_texto = (
        REPORT_STATUS_LABELS.get(status_filter, str(status_filter).capitalize())
        if status_filter
        else "Todos los estados"
    )
    satisfaccion_texto = (
        f"{float(avg_satisfaction):.2f} / 5.00 ({rated_count} cal.)"
        if avg_satisfaction is not None
        else "Sin calificaciones"
    )

    if not REPORTLAB_AVAILABLE:
        lines = [
            "DENTAL BLANC - INFORME GENERAL DE CITAS AGENDADAS",
            f"Fecha de emision: {fecha_emision}",
            f"Periodo: {periodo_texto}",
            f"Filtro estado: {estado_filtro_texto}",
            f"Total: {total} | Pendientes: {pending} | Confirmadas: {confirmed} | Completadas: {completed} | Canceladas: {cancelled} | Satisfaccion: {satisfaccion_texto}",
        ]
        for r in rows:
            lines.append(
                f"#{r['id']} | {r['date']} | {r['time']} | {r['client_name']} | {r['client_cedula']} | {r['dentist_name']} | {r['service_name']} | {r['status']} | {r['satisfaction_rating'] or 'N/A'}"
            )
        return "\n".join(lines).encode("utf-8")

    buffer = BytesIO()
    # Orientacion horizontal (792x612 pt, ancho util 720 pt) para tabla clinica de 9 columnas
    doc = SimpleDocTemplate(
        buffer,
        pagesize=landscape(letter),
        leftMargin=36,
        rightMargin=36,
        topMargin=32,
        bottomMargin=32,
    )

    styles = getSampleStyleSheet()

    c_primary = colors.HexColor("#0284C7")
    c_primary_dark = colors.HexColor("#0369A1")
    c_slate_dark = colors.HexColor("#0F172A")
    c_slate_body = colors.HexColor("#334155")
    c_slate_light = colors.HexColor("#64748B")
    c_bg_subtle = colors.HexColor("#F8FAFC")
    c_border = colors.HexColor("#E2E8F0")

    brand_style = ParagraphStyle(
        "ReportBrandTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=c_primary_dark,
    )
    doc_meta_style = ParagraphStyle(
        "ReportMeta",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        alignment=2,
        textColor=c_slate_body,
    )
    section_heading = ParagraphStyle(
        "ReportSectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=10.5,
        leading=14,
        textColor=c_primary_dark,
    )
    kpi_label_style = ParagraphStyle(
        "ReportKpiLabel",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=7.5,
        leading=10,
        alignment=1,
        textColor=c_slate_light,
    )
    kpi_value_style = ParagraphStyle(
        "ReportKpiValue",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=13,
        leading=16,
        alignment=1,
        textColor=c_slate_dark,
    )
    kpi_sat_style = ParagraphStyle(
        "ReportKpiSat",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9.5,
        leading=13,
        alignment=1,
        textColor=c_primary_dark,
    )
    table_header_style = ParagraphStyle(
        "ReportTableHeader",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8,
        leading=10,
        textColor=colors.white,
    )
    table_header_center = ParagraphStyle(
        "ReportTableHeaderCenter",
        parent=table_header_style,
        alignment=1,
    )
    cell_style = ParagraphStyle(
        "ReportCell",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7.8,
        leading=10.5,
        textColor=c_slate_body,
    )
    cell_bold_style = ParagraphStyle(
        "ReportCellBold",
        parent=cell_style,
        fontName="Helvetica-Bold",
        textColor=c_slate_dark,
    )
    cell_center_style = ParagraphStyle(
        "ReportCellCenter",
        parent=cell_style,
        alignment=1,
    )
    footer_style = ParagraphStyle(
        "ReportFooter",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7.5,
        leading=10.5,
        alignment=1,
        textColor=c_slate_light,
    )

    story = []

    # 1. ENCABEZADO INSTITUCIONAL
    header_left = (
        "<b>DENTAL BLANC</b><br/>"
        "<font size='9.5' color='#0284C7'><b>Clínica Odontológica Especializada</b></font><br/>"
        "<font size='7.5' color='#64748B'>NIT: 901.458.789-2 &bull; Habilitación Seccional de Salud No. 11001-09823</font>"
    )
    header_right = (
        "<font size='11' color='#0369A1'><b>INFORME GENERAL DE CITAS AGENDADAS</b></font><br/>"
        f"<b>Fecha de Emisión:</b> {_esc(fecha_emision)}<br/>"
        f"<b>Periodo:</b> {_esc(periodo_texto)} &bull; <b>Estado:</b> {_esc(estado_filtro_texto)}"
    )

    header_table = Table(
        [[Paragraph(header_left, brand_style), Paragraph(header_right, doc_meta_style)]],
        colWidths=[400, 320],
    )
    header_table.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    story.append(header_table)
    story.append(
        HRFlowable(
            width="100%",
            thickness=1.5,
            color=c_primary,
            spaceBefore=4,
            spaceAfter=10,
        )
    )

    # 2. RESUMEN EJECUTIVO DE KPIs
    story.append(Paragraph("RESUMEN EJECUTIVO DE INDICADORES (KPI)", section_heading))
    story.append(Spacer(1, 5))

    kpi_rows = [
        [
            Paragraph("TOTAL AGENDADAS", kpi_label_style),
            Paragraph("PENDIENTES", kpi_label_style),
            Paragraph("CONFIRMADAS", kpi_label_style),
            Paragraph("COMPLETADAS", kpi_label_style),
            Paragraph("CANCELADAS", kpi_label_style),
            Paragraph("PROM. SATISFACCIÓN", kpi_label_style),
        ],
        [
            Paragraph(str(total), kpi_value_style),
            Paragraph(f"<font color='#B45309'>{pending}</font>", kpi_value_style),
            Paragraph(f"<font color='#0369A1'>{confirmed}</font>", kpi_value_style),
            Paragraph(f"<font color='#047857'>{completed}</font>", kpi_value_style),
            Paragraph(f"<font color='#475569'>{cancelled}</font>", kpi_value_style),
            Paragraph(_esc(satisfaccion_texto), kpi_sat_style),
        ],
    ]
    kpi_table = Table(kpi_rows, colWidths=[115, 110, 110, 110, 110, 165])
    kpi_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), c_bg_subtle),
                ("BACKGROUND", (0, 1), (-1, 1), colors.white),
                ("BOX", (0, 0), (-1, -1), 0.75, c_border),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, c_border),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, 0), 5),
                ("BOTTOMPADDING", (0, 0), (-1, 0), 4),
                ("TOPPADDING", (0, 1), (-1, 1), 7),
                ("BOTTOMPADDING", (0, 1), (-1, 1), 7),
            ]
        )
    )
    story.append(kpi_table)
    story.append(Spacer(1, 12))

    # 3. DESGLOSE POR ESPECIALIDAD / SERVICIO
    services_breakdown = _extract_services_breakdown(rows, stats)
    breakdown_rows = [
        [
            Paragraph("ESPECIALIDAD / SERVICIO", table_header_style),
            Paragraph("CANTIDAD DE CITAS", table_header_center),
            Paragraph("PARTICIPACIÓN (%)", table_header_center),
        ]
    ]
    if services_breakdown:
        for item in services_breakdown:
            svc_name = item.get("service_name", "Consulta General")
            svc_count = int(item.get("count", 0))
            svc_pct = float(item.get("percentage", 0.0))
            breakdown_rows.append(
                [
                    Paragraph(_esc(svc_name), cell_bold_style),
                    Paragraph(str(svc_count), cell_center_style),
                    Paragraph(f"{svc_pct:.1f}%", cell_center_style),
                ]
            )
    else:
        breakdown_rows.append(
            [
                Paragraph("Sin registros de servicios para los criterios seleccionados.", cell_style),
                Paragraph("0", cell_center_style),
                Paragraph("0.0%", cell_center_style),
            ]
        )

    breakdown_table = Table(breakdown_rows, colWidths=[440, 140, 140], repeatRows=1)
    breakdown_style = [
        ("BACKGROUND", (0, 0), (-1, 0), c_primary_dark),
        ("BOX", (0, 0), (-1, -1), 0.6, c_border),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, c_border),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 4.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ]
    for idx in range(1, len(breakdown_rows)):
        bg = colors.white if idx % 2 == 1 else c_bg_subtle
        breakdown_style.append(("BACKGROUND", (0, idx), (-1, idx), bg))
    breakdown_table.setStyle(TableStyle(breakdown_style))

    story.append(
        KeepTogether(
            [
                Paragraph("DESGLOSE POR ESPECIALIDAD / SERVICIO", section_heading),
                Spacer(1, 5),
                breakdown_table,
            ]
        )
    )
    story.append(Spacer(1, 14))

    # 4. TABLA DETALLADA DE CITAS DEL PERIODO
    story.append(Paragraph("DETALLE DE CITAS DEL PERIODO", section_heading))
    story.append(Spacer(1, 5))

    detail_rows = [
        [
            Paragraph("ID", table_header_center),
            Paragraph("FECHA", table_header_center),
            Paragraph("HORA", table_header_center),
            Paragraph("PACIENTE", table_header_style),
            Paragraph("CÉDULA", table_header_center),
            Paragraph("ODONTÓLOGO", table_header_style),
            Paragraph("SERVICIO", table_header_style),
            Paragraph("ESTADO", table_header_center),
            Paragraph("SATISF.", table_header_center),
        ]
    ]

    if rows:
        for row in rows:
            status_code = row["status"]
            status_text = REPORT_STATUS_LABELS.get(status_code, str(status_code).capitalize())
            rating = row["satisfaction_rating"]
            rating_text = f"{rating} / 5" if rating is not None else "N/A"
            detail_rows.append(
                [
                    Paragraph(f"#{_esc(row['id'])}", cell_center_style),
                    Paragraph(_esc(_format_report_date(row["date"])), cell_center_style),
                    Paragraph(_esc(_format_report_time(row["time"])), cell_center_style),
                    Paragraph(_esc(row["client_name"]), cell_bold_style),
                    Paragraph(_esc(row["client_cedula"]), cell_center_style),
                    Paragraph(_esc(row["dentist_name"]), cell_style),
                    Paragraph(_esc(row["service_name"]), cell_style),
                    Paragraph(_esc(status_text), cell_center_style),
                    Paragraph(_esc(rating_text), cell_center_style),
                ]
            )
    else:
        detail_rows.append(
            [
                Paragraph("No se encontraron citas registradas para los filtros seleccionados.", cell_style),
                "",
                "",
                "",
                "",
                "",
                "",
                "",
                "",
            ]
        )

    detail_table = Table(
        detail_rows,
        colWidths=[38, 62, 56, 128, 72, 116, 118, 72, 58],
        repeatRows=1,
    )
    detail_style = [
        ("BACKGROUND", (0, 0), (-1, 0), c_slate_dark),
        ("BOX", (0, 0), (-1, -1), 0.6, c_border),
        ("INNERGRID", (0, 0), (-1, -1), 0.4, c_border),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 4.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
    ]
    if rows:
        for idx in range(1, len(detail_rows)):
            bg = colors.white if idx % 2 == 1 else c_bg_subtle
            detail_style.append(("BACKGROUND", (0, idx), (-1, idx), bg))
    else:
        detail_style.append(("SPAN", (0, 1), (-1, 1)))
        detail_style.append(("ALIGN", (0, 1), (-1, 1), "CENTER"))
        detail_style.append(("BACKGROUND", (0, 1), (-1, 1), c_bg_subtle))

    detail_table.setStyle(TableStyle(detail_style))
    story.append(detail_table)
    story.append(Spacer(1, 14))

    # 5. PIE DE PÁGINA INSTITUCIONAL
    story.append(
        HRFlowable(
            width="100%",
            thickness=0.5,
            color=c_border,
            spaceBefore=0,
            spaceAfter=6,
        )
    )
    nota_pie = (
        "<b>Dental Blanc &bull; Dirección Administrativa y Clínica</b><br/>"
        "Sede Principal: Carrera 15 # 85-30, Bogotá D.C., Colombia &bull; PBX: (601) 745-0000<br/>"
        "Documento generado automáticamente por el Módulo de Reportes Administrativos de Dental Blanc."
    )
    story.append(Paragraph(nota_pie, footer_style))

    doc.build(story)
    return buffer.getvalue()
