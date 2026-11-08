<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Invoice {{ $invoice->invoice_number }}</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #333333;
            font-size: 12px;
            line-height: 1.4;
            margin: 0;
            padding: 20px;
        }
        .header {
            width: 100%;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        .header table {
            width: 100%;
        }
        .brand-title {
            font-size: 20px;
            font-weight: bold;
            color: #1e3a8a;
            margin: 0;
        }
        .brand-subtitle {
            font-size: 11px;
            color: #64748b;
            margin-top: 3px;
        }
        .invoice-title {
            font-size: 22px;
            font-weight: bold;
            color: #0f172a;
            text-align: right;
            margin: 0;
        }
        .invoice-meta {
            font-size: 11px;
            color: #475569;
            text-align: right;
            margin-top: 5px;
        }
        .badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .badge-paid {
            background-color: #dcfce7;
            color: #15803d;
        }
        .badge-issued {
            background-color: #e0f2fe;
            color: #0369a1;
        }
        .badge-void {
            background-color: #fee2e2;
            color: #b91c1c;
        }
        .two-column {
            width: 100%;
            margin-bottom: 25px;
        }
        .two-column td {
            vertical-align: top;
            width: 50%;
        }
        .section-title {
            font-size: 11px;
            font-weight: bold;
            text-transform: uppercase;
            color: #64748b;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 4px;
            margin-bottom: 8px;
        }
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        .items-table th {
            background-color: #f8fafc;
            color: #334155;
            font-weight: 600;
            text-align: left;
            padding: 8px 10px;
            border-bottom: 2px solid #cbd5e1;
            font-size: 11px;
        }
        .items-table td {
            padding: 8px 10px;
            border-bottom: 1px solid #e2e8f0;
            font-size: 11px;
        }
        .items-table tr:last-child td {
            border-bottom: none;
        }
        .text-right {
            text-align: right;
        }
        .text-center {
            text-align: center;
        }
        .totals-table {
            width: 45%;
            margin-left: auto;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        .totals-table td {
            padding: 6px 10px;
            font-size: 11px;
        }
        .totals-table .total-row {
            border-top: 2px solid #cbd5e1;
            font-size: 13px;
            font-weight: bold;
            color: #1e3a8a;
        }
        .footer {
            margin-top: 40px;
            border-top: 1px solid #e2e8f0;
            padding-top: 15px;
            font-size: 10px;
            color: #64748b;
            text-align: center;
        }
    </style>
</head>
<body>

    <div class="header">
        <table>
            <tr>
                <td style="width: 60%;">
                    <div class="brand-title">CAMERA RENTAL INDONESIA</div>
                    <div class="brand-subtitle">Platform Sewa Kamera & Lensa Profesional</div>
                    <div class="brand-subtitle">Jl. Senayan Raya No. 45, Jakarta Selatan | cs@camerarental.id</div>
                </td>
                <td style="width: 40%; text-align: right;">
                    <div class="invoice-title">INVOICE</div>
                    <div class="invoice-meta"><strong>No:</strong> {{ $invoice->invoice_number }}</div>
                    <div class="invoice-meta"><strong>Tanggal:</strong> {{ $invoice->issued_at->format('d/m/Y') }}</div>
                    <div class="invoice-meta">
                        <strong>Status:</strong> 
                        <span class="badge badge-{{ $invoice->status }}">{{ $invoice->status }}</span>
                    </div>
                </td>
            </tr>
        </table>
    </div>

    <table class="two-column">
        <tr>
            <td style="padding-right: 15px;">
                <div class="section-title">Ditagihkan Kepada</div>
                <strong>{{ $invoice->snapshot['customer']['name'] ?? $invoice->booking->customer_name }}</strong><br>
                Email: {{ $invoice->snapshot['customer']['email'] ?? $invoice->booking->customer_email }}<br>
                Telepon: {{ $invoice->snapshot['customer']['phone'] ?? $invoice->booking->customer_phone }}<br>
                @if(!empty($invoice->snapshot['delivery_address']['full_address']))
                    Alamat: {{ $invoice->snapshot['delivery_address']['full_address'] }}
                @endif
            </td>
            <td style="padding-left: 15px;">
                <div class="section-title">Informasi Pesanan</div>
                <strong>Kode Booking:</strong> {{ $invoice->booking->booking_code }}<br>
                <strong>Metode Serah-Terima:</strong> {{ strtoupper($invoice->booking->fulfillment_method) }}<br>
                <strong>Rentang Sewa:</strong> {{ $invoice->booking->start_date->format('d/m/Y') }} s/d {{ $invoice->booking->end_date->format('d/m/Y') }}<br>
                <strong>Status Booking:</strong> {{ strtoupper($invoice->booking->status) }}
            </td>
        </tr>
    </table>

    <table class="items-table">
        <thead>
            <tr>
                <th style="width: 5%;">No</th>
                <th style="width: 45%;">Item / Kamera</th>
                <th style="width: 15%;" class="text-center">Durasi</th>
                <th style="width: 15%;" class="text-right">Harga/Hari</th>
                <th style="width: 20%;" class="text-right">Subtotal</th>
            </tr>
        </thead>
        <tbody>
            @php $i = 1; @endphp
            @foreach($invoice->snapshot['items'] ?? [] as $item)
                <tr>
                    <td class="text-center">{{ $i++ }}</td>
                    <td>
                        <strong>{{ $item['camera_name'] }}</strong>
                        @if(!empty($item['unit_codes']))
                            <div style="font-size: 10px; color: #64748b;">Unit: {{ implode(', ', $item['unit_codes']) }}</div>
                        @endif
                    </td>
                    <td class="text-center">{{ $item['total_days'] }} Hari</td>
                    <td class="text-right">Rp {{ number_format($item['daily_price'], 0, ',', '.') }}</td>
                    <td class="text-right">Rp {{ number_format($item['subtotal'], 0, ',', '.') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals-table">
        <tr>
            <td>Subtotal Sewa:</td>
            <td class="text-right">Rp {{ number_format($invoice->subtotal, 0, ',', '.') }}</td>
        </tr>
        @if($invoice->delivery_fee > 0)
            <tr>
                <td>Biaya Pengantaran:</td>
                <td class="text-right">Rp {{ number_format($invoice->delivery_fee, 0, ',', '.') }}</td>
            </tr>
        @endif
        @if($invoice->penalty_total > 0)
            <tr>
                <td style="color: #b91c1c;">Tagihan Denda:</td>
                <td class="text-right" style="color: #b91c1c;">Rp {{ number_format($invoice->penalty_total, 0, ',', '.') }}</td>
            </tr>
        @endif
        <tr class="total-row">
            <td>TOTAL:</td>
            <td class="text-right">Rp {{ number_format($invoice->total, 0, ',', '.') }}</td>
        </tr>
    </table>

    @if(!empty($invoice->snapshot['penalties']))
        <div style="margin-bottom: 20px;">
            <div class="section-title">Rincian Denda</div>
            <table class="items-table">
                <thead>
                    <tr>
                        <th style="width: 25%;">Jenis Denda</th>
                        <th style="width: 50%;">Keterangan</th>
                        <th style="width: 25%;" class="text-right">Nominal</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($invoice->snapshot['penalties'] as $penalty)
                        <tr>
                            <td>{{ strtoupper($penalty['type']) }}</td>
                            <td>{{ $penalty['description'] }}</td>
                            <td class="text-right">Rp {{ number_format($penalty['amount'], 0, ',', '.') }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    @endif

    <div class="footer">
        Terima kasih atas kepercayaan Anda menyewa di Camera Rental Indonesia.<br>
        Simpan invoice ini sebagai bukti transaksi resmi. Layanan bantuan CS: 0812-3456-7890 | support@camerarental.id
    </div>

</body>
</html>

