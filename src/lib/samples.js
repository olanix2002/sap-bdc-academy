/**
 * Realistic SAP-style sample tables + a pure-JS SQL engine wrapper.
 *
 * Engine: AlaSQL (pure JavaScript, ZERO wasm / external file dependencies).
 * Tables mirror ABAP DDIC structures so learners practise the joins and field
 * semantics they will meet on a real S/4HANA tenant.
 *
 *   MARA  Material master (general)      VBAP  Sales document item
 *   MAKT  Material descriptions          KNA1  Customer master
 *   T001W Plant / location               VBAK  Sales document header (audit trail: VBAK_LOG)
 */
import alasql from 'alasql'

/* ------------------------------------------------------------------ */
/* MARA — Material master                                              */
/* ------------------------------------------------------------------ */
export const MARA = [
  { MANDT: '300', MATNR: 'RAW-1000', ERSTMAT: 'ROH-1000', MATKL: 'RM', MEINS: 'KG', BRGEW: 24.5, NTGEW: 23.1, GEWEI: 'KG', MTART: 'ROH', BGGRP: 'M01', LVORM: ' ', SPART: '', EXTRAWE: 1, ZUSCHL: ' ', VPRSV: 'S', BKLAS: 'RM-A' },
  { MANDT: '300', MATNR: 'RAW-1001', ERSTMAT: 'ROH-1001', MATKL: 'RM', MEINS: 'L',  BRGEW: 11.2, NTGEW: 10.8, GEWEI: 'L', MTART: 'ROH', BGGRP: 'M01', LVORM: ' ', SPART: '', EXTRAWE: 1, ZUSCHL: ' ', VPRSV: 'S', BKLAS: 'RM-B' },
  { MANDT: '300', MATNR: 'HALF-2000', ERSTMAT: '', MATKL: 'HLB', MEINS: 'ST', BRGEW: 3.4, NTGEW: 3.2, GEWEI: 'KG', MTART: 'HALB', BGGRP: 'M02', LVORM: ' ', SPART: '', EXTRAWE: 1, ZUSCHL: ' ', VPRSV: 'V', BKLAS: 'HLB-STD' },
  { MANDT: '300', MATNR: 'HALF-2001', ERSTMAT: '', MATKL: 'HLB', MEINS: 'ST', BRGEW: 5.1, NTGEW: 4.9, GEWEI: 'KG', MTART: 'HALB', BGGRP: 'M02', LVORM: 'X', SPART: '', EXTRAWE: 1, ZUSCHL: ' ', VPRSV: 'V', BKLAS: 'HLB-STD' },
  { MANDT: '300', MATNR: 'FG-3000', ERSTMAT: '', MATKL: 'FERT', MEINS: 'ST', BRGEW: 18.0, NTGEW: 17.4, GEWEI: 'KG', MTART: 'FERT', BGGRP: 'M03', LVORM: ' ', SPART: 'L0', EXTRAWE: 1, ZUSCHL: ' ', VPRSV: 'S', BKLAS: 'FG-A' },
  { MANDT: '300', MATNR: 'FG-3001', ERSTMAT: '', MATKL: 'FERT', MEINS: 'ST', BRGEW: 22.6, NTGEW: 21.9, GEWEI: 'KG', MTART: 'FERT', BGGRP: 'M03', LVORM: ' ', SPART: 'L0', EXTRAWE: 1, ZUSCHL: ' ', VPRSV: 'S', BKLAS: 'FG-A' },
  { MANDT: '300', MATNR: 'FG-3002', ERSTMAT: '', MATKL: 'FERT', MEINS: 'ST', BRGEW: 9.8, NTGEW: 9.3, GEWEI: 'KG', MTART: 'FERT', BGGRP: 'M04', LVORM: ' ', SPART: 'L1', EXTRAWE: 1, ZUSCHL: ' ', VPRSV: 'N', BKLAS: 'FG-B' },
  { MANDT: '300', MATNR: 'SP-4000', ERSTMAT: '', MATKL: 'HIBE', MEINS: 'ST', BRGEW: 0.3, NTGEW: 0.28, GEWEI: 'KG', MTART: 'HIBE', BGGRP: 'M05', LVORM: ' ', SPART: 'L0', EXTRAWE: 1, ZUSCHL: ' ', VPRSV: 'V', BKLAS: 'SP-STD' },
  { MANDT: '300', MATNR: 'PKG-5000', ERSTMAT: '', MATKL: 'VERP', MEINS: 'ST', BRGEW: 0.5, NTGEW: 0.1, GEWEI: 'KG', MTART: 'VERP', BGGRP: 'M05', LVORM: ' ', SPART: '', EXTRAWE: 0, ZUSCHL: ' ', VPRSV: 'S', BKLAS: 'PKG' },
  { MANDT: '300', MATNR: 'TRADE-6000', ERSTMAT: '', MATKL: 'HANL', MEINS: 'ST', BRGEW: 64.0, NTGEW: 60.0, GEWEI: 'KG', MTART: 'HANL', BGGRP: 'M06', LVORM: ' ', SPART: 'L2', EXTRAWE: 1, ZUSCHL: ' ', VPRSV: 'S', BKLAS: 'TR-A' },
  { MANDT: '800', MATNR: 'RAW-1000', ERSTMAT: 'ROH-1000', MATKL: 'RM', MEINS: 'KG', BRGEW: 24.5, NTGEW: 23.1, GEWEI: 'KG', MTART: 'ROH', BGGRP: 'M01', LVORM: ' ', SPART: '', EXTRAWE: 1, ZUSCHL: ' ', VPRSV: 'S', BKLAS: 'RM-A' }
]

/* ------------------------------------------------------------------ */
/* MAKT — Material descriptions                                        */
/* ------------------------------------------------------------------ */
export const MAKT = [
  { MANDT: '300', MATNR: 'RAW-1000', SPRAS: 'E', MAKTX: 'Cold-rolled steel coil 1.0mm' },
  { MANDT: '300', MATNR: 'RAW-1001', SPRAS: 'E', MAKTX: 'Industrial lubricant, drum 200L' },
  { MANDT: '300', MATNR: 'HALF-2000', SPRAS: 'E', MAKTX: 'Pump assembly, mid-size' },
  { MANDT: '300', MATNR: 'HALF-2001', SPRAS: 'E', MAKTX: 'Pump assembly, mid-size (legacy)' },
  { MANDT: '300', MATNR: 'FG-3000', SPRAS: 'E', MAKTX: 'Industrial pump P-3000, standard' },
  { MANDT: '300', MATNR: 'FG-3001', SPRAS: 'E', MAKTX: 'Industrial pump P-3001, heavy duty' },
  { MANDT: '300', MATNR: 'FG-3002', SPRAS: 'E', MAKTX: 'Compact pump P-3002, light' },
  { MANDT: '300', MATNR: 'SP-4000', SPRAS: 'E', MAKTX: 'Seal kit for P-3000/P-3001' },
  { MANDT: '300', MATNR: 'PKG-5000', SPRAS: 'E', MAKTX: 'Export pallet, wooden, ISPM-15' },
  { MANDT: '300', MATNR: 'TRADE-6000', SPRAS: 'E', MAKTX: 'Trade sale — pump P-3000 (resale)' },
  { MANDT: '300', MATNR: 'RAW-1000', SPRAS: 'D', MAKTX: 'Walzstahl-Coil 1,0mm' }
]

/* ------------------------------------------------------------------ */
/* T001W — Plants / locations                                          */
/* ------------------------------------------------------------------ */
export const T001W = [
  { MANDT: '300', WERKS: '1000', NAME1: 'Chicago Production', LAND1: 'US', REGIO: 'IL', VKORG: '1010' },
  { MANDT: '300', WERKS: '1100', NAME1: 'Stuttgart Production', LAND1: 'DE', REGIO: 'BW', VKORG: '1010' },
  { MANDT: '300', WERKS: '1200', NAME1: 'Singapore Distribution', LAND1: 'SG', REGIO: '', VKORG: '2010' },
  { MANDT: '300', WERKS: '1300', NAME1: 'Monterrey Plant', LAND1: 'MX', REGIO: 'NL', VKORG: '1020' }
]

/* ------------------------------------------------------------------ */
/* KNA1 — Customer master                                              */
/* ------------------------------------------------------------------ */
export const KNA1 = [
  { MANDT: '300', KUNNR: '100001', NAME1: 'Acme Industrial GmbH', LAND1: 'DE', REGIO: 'BY', ORT01: 'Munich', PSTLZ: '80331', KTOKD: 'KA', VSBED: '01', SPERR: ' ', STCEG: 'DE123456789', COUNTRY: 'DE' },
  { MANDT: '300', KUNNR: '100002', NAME1: 'Pacific Manufacturing Ltd', LAND1: 'SG', REGIO: '', ORT01: 'Singapore', PSTLZ: '018956', KTOKD: 'KA', VSBED: '02', SPERR: 'X', STCEG: '', COUNTRY: 'SG' },
  { MANDT: '300', KUNNR: '100003', NAME1: 'Midwest Tool & Die Co', LAND1: 'US', REGIO: 'OH', ORT01: 'Cleveland', PSTLZ: '44114', KTOKD: 'KB', VSBED: '01', SPERR: ' ', STCEG: 'US9876543', COUNTRY: 'US' },
  { MANDT: '300', KUNNR: '100004', NAME1: 'Nordic Energy AB', LAND1: 'SE', REGIO: '11', ORT01: 'Gothenburg', PSTLZ: '400', KTOKD: 'KC', VSBED: '03', SPERR: ' ', STCEG: 'SE555', COUNTRY: 'SE' },
  { MANDT: '300', KUNNR: '100005', NAME1: 'Gulf Petro Services', LAND1: 'MX', REGIO: 'NL', ORT01: 'Monterrey', PSTLZ: '64000', KTOKD: 'KB', VSBED: '02', SPERR: ' ', STCEG: 'MX111', COUNTRY: 'MX' },
  { MANDT: '300', KUNNR: '200001', NAME1: 'Internal — Direct Sales', LAND1: 'DE', REGIO: 'BW', ORT01: 'Stuttgart', PSTLZ: '70173', KTOKD: 'KS', VSBED: ' ', SPERR: ' ', STCEG: '', COUNTRY: 'DE' }
]

/* ------------------------------------------------------------------ */
/* VBAK — Sales document header                                        */
/* ------------------------------------------------------------------ */
export const VBAK = [
  { MANDT: '300', VBELN: '0012345678', AUART: 'OR', VKORG: '1010', VTWEG: '10', SPART: 'L0', KUNNR: '100001', ERDAT: '2026-08-03', VSTEL: '1000', WAERK: 'EUR', NETWR: 184500.0, FKDAT: '2026-08-05', VBTYP: 'C', LFSTA: 'B', ABGRU: '' },
  { MANDT: '300', VBELN: '0012345679', AUART: 'OR', VKORG: '1010', VTWEG: '10', SPART: 'L0', KUNNR: '100003', ERDAT: '2026-08-04', VSTEL: '1000', WAERK: 'USD', NETWR: 96200.5, FKDAT: '', VBTYP: 'C', LFSTA: 'A', ABGRU: '' },
  { MANDT: '300', VBELN: '0012345680', AUART: 'OR', VKORG: '1020', VTWEG: '10', SPART: 'L1', KUNNR: '100005', ERDAT: '2026-08-06', VSTEL: '1300', WAERK: 'USD', NETWR: 41250.0, FKDAT: '', VBTYP: 'C', LFSTA: 'B', ABGRU: '' },
  { MANDT: '300', VBELN: '0012345681', AUART: 'BF', VKORG: '1010', VTWEG: '20', SPART: 'L2', KUNNR: '100004', ERDAT: '2026-07-28', VSTEL: '1100', WAERK: 'SEK', NETWR: 228400.0, FKDAT: '2026-07-30', VBTYP: 'H', LFSTA: 'C', ABGRU: '' },
  { MANDT: '300', VBELN: '0012345682', AUART: 'CR', VKORG: '1010', VTWEG: '10', SPART: 'L0', KUNNR: '100001', ERDAT: '2026-09-01', VSTEL: '1000', WAERK: 'EUR', NETWR: -14500.0, FKDAT: '', VBTYP: 'H', LFSTA: '', ABGRU: '01' },
  { MANDT: '300', VBELN: '0012345683', AUART: 'OR', VKORG: '1010', VTWEG: '10', SPART: 'L0', KUNNR: '200001', ERDAT: '2026-09-02', VSTEL: '1100', WAERK: 'EUR', NETWR: 8990.0, FKDAT: '2026-09-03', VBTYP: 'C', LFSTA: 'C', ABGRU: '' },
  { MANDT: '300', VBELN: '0012345684', AUART: 'DR', VKORG: '1020', VTWEG: '20', SPART: 'L1', KUNNR: '100002', ERDAT: '2026-09-05', VSTEL: '1200', WAERK: 'SGD', NETWR: 12050.0, FKDAT: '', VBTYP: 'J', LFSTA: 'A', ABGRU: '' }
]

/* ------------------------------------------------------------------ */
/* VBAP — Sales document item                                          */
/* ------------------------------------------------------------------ */
export const VBAP = [
  { MANDT: '300', VBELN: '0012345678', POSNR: '000010', MATNR: 'FG-3000', WERKS: '1000', KWMENG: 25, NETWR: 142500.0, NETPR: 5700.0, WMENG: 25, MEINS: 'ST', VRKME: '1010', ABGRU: '', MATKL: 'FERT', SPART: 'L0' },
  { MANDT: '300', VBELN: '0012345678', POSNR: '000020', MATNR: 'SP-4000', WERKS: '1000', KWMENG: 25, NETWR: 3200.0, NETPR: 128.0, WMENG: 25, MEINS: 'ST', VRKME: '1010', ABGRU: '', MATKL: 'HIBE', SPART: 'L0' },
  { MANDT: '300', VBELN: '0012345678', POSNR: '000030', MATNR: 'PKG-5000', WERKS: '1000', KWMENG: 5, NETWR: 3800.0, NETPR: 760.0, WMENG: 5, MEINS: 'ST', VRKME: '1010', ABGRU: '', MATKL: 'VERP', SPART: 'L0' },
  { MANDT: '300', VBELN: '0012345679', POSNR: '000010', MATNR: 'FG-3001', WERKS: '1100', KWMENG: 10, NETWR: 74000.0, NETPR: 7400.0, WMENG: 10, MEINS: 'ST', VRKME: '1010', ABGRU: '', MATKL: 'FERT', SPART: 'L0' },
  { MANDT: '300', VBELN: '0012345679', POSNR: '000020', MATNR: 'HALF-2000', WERKS: '1100', KWMENG: 40, NETWR: 22200.5, NETPR: 555.0, WMENG: 0, MEINS: 'ST', VRKME: '1010', ABGRU: '', MATKL: 'HLB', SPART: 'L0' },
  { MANDT: '300', VBELN: '0012345680', POSNR: '000010', MATNR: 'FG-3002', WERKS: '1300', KWMENG: 15, NETWR: 36150.0, NETPR: 2410.0, WMENG: 15, MEINS: 'ST', VRKME: '1020', ABGRU: '', MATKL: 'FERT', SPART: 'L1' },
  { MANDT: '300', VBELN: '0012345680', POSNR: '000020', MATNR: 'RAW-1000', WERKS: '1300', KWMENG: 2000, NETWR: 5100.0, NETPR: 2.55, WMENG: 2000, MEINS: 'KG', VRKME: '1020', ABGRU: '', MATKL: 'RM', SPART: 'L1' },
  { MANDT: '300', VBELN: '0012345681', POSNR: '000010', MATNR: 'TRADE-6000', WERKS: '1100', KWMENG: 30, NETWR: 165600.0, NETPR: 5520.0, WMENG: 30, MEINS: 'ST', VRKME: '1010', ABGRU: '', MATKL: 'HANL', SPART: 'L2' },
  { MANDT: '300', VBELN: '0012345681', POSNR: '000020', MATNR: 'SP-4000', WERKS: '1100', KWMENG: 60, NETWR: 7680.0, NETPR: 128.0, WMENG: 60, MEINS: 'ST', VRKME: '1010', ABGRU: '', MATKL: 'HIBE', SPART: 'L2' },
  { MANDT: '300', VBELN: '0012345681', POSNR: '000030', MATNR: 'RAW-1001', WERKS: '1100', KWMENG: 500, NETWR: 25120.0, NETPR: 50.24, WMENG: 500, MEINS: 'L', VRKME: '1010', ABGRU: '', MATKL: 'RM', SPART: 'L2' },
  { MANDT: '300', VBELN: '0012345682', POSNR: '000010', MATNR: 'FG-3000', WERKS: '1000', KWMENG: -3, NETWR: -17100.0, NETPR: 5700.0, WMENG: 0, MEINS: 'ST', VRKME: '1010', ABGRU: '01', MATKL: 'FERT', SPART: 'L0' },
  { MANDT: '300', VBELN: '0012345683', POSNR: '000010', MATNR: 'SP-4000', WERKS: '1000', KWMENG: 4, NETWR: 512.0, NETPR: 128.0, WMENG: 4, MEINS: 'ST', VRKME: '1010', ABGRU: '', MATKL: 'HIBE', SPART: 'L0' },
  { MANDT: '300', VBELN: '0012345683', POSNR: '000020', MATNR: 'PKG-5000', WERKS: '1000', KWMENG: 2, NETWR: 1520.0, NETPR: 760.0, WMENG: 2, MEINS: 'ST', VRKME: '1010', ABGRU: '', MATKL: 'VERP', SPART: 'L0' },
  { MANDT: '300', VBELN: '0012345684', POSNR: '000010', MATNR: 'FG-3002', WERKS: '1300', KWMENG: 5, NETWR: 12050.0, NETPR: 2410.0, WMENG: 5, MEINS: 'ST', VRKME: '1020', ABGRU: '', MATKL: 'FERT', SPART: 'L1' }
]

/* ------------------------------------------------------------------ */
/* VBAK_LOG — header change/audit trail (drives Delta & CDC lessons)   */
/* ChangePointer: 1 = Insert, 2 = Update, 3 = Delete                   */
/* ------------------------------------------------------------------ */
export const VBAK_LOG = [
  { LOADID: 'LOAD1', LOADSEGMENT: 'VBAK', SEGMENT: 'SEG1', CHANGEPOINTER: '1', CHANGEDMODE: 'INSERT', VBELN: '0012345678', KUNNR: '100001', NETWR: 184500.0, CHGTIME: '2026-08-03T08:12:00' },
  { LOADID: 'LOAD2', LOADSEGMENT: 'VBAK', SEGMENT: 'SEG1', CHANGEPOINTER: '1', CHANGEDMODE: 'INSERT', VBELN: '0012345679', KUNNR: '100003', NETWR: 96200.5, CHGTIME: '2026-08-04T09:02:00' },
  { LOADID: 'LOAD3', LOADSEGMENT: 'VBAK', SEGMENT: 'SEG1', CHANGEPOINTER: '2', CHANGEDMODE: 'UPDATE', VBELN: '0012345679', KUNNR: '100003', NETWR: 96200.5, CHGTIME: '2026-08-04T11:40:00' },
  { LOADID: 'LOAD4', LOADSEGMENT: 'VBAK', SEGMENT: 'SEG1', CHANGEPOINTER: '1', CHANGEDMODE: 'INSERT', VBELN: '0012345680', KUNNR: '100005', NETWR: 41250.0, CHGTIME: '2026-08-06T07:55:00' },
  { LOADID: 'LOAD5', LOADSEGMENT: 'VBAK', SEGMENT: 'SEG1', CHANGEPOINTER: '2', CHANGEDMODE: 'UPDATE', VBELN: '0012345679', KUNNR: '100003', NETWR: 99875.0, CHGTIME: '2026-08-09T14:18:00' },
  { LOADID: 'LOAD6', LOADSEGMENT: 'VBAK', SEGMENT: 'SEG1', CHANGEPOINTER: '2', CHANGEDMODE: 'UPDATE', VBELN: '0012345678', KUNNR: '100001', NETWR: 184500.0, CHGTIME: '2026-08-12T10:05:00' },
  { LOADID: 'LOAD7', LOADSEGMENT: 'VBAK', SEGMENT: 'SEG1', CHANGEPOINTER: '3', CHANGEDMODE: 'DELETE', VBELN: '0012345679', KUNNR: '100003', NETWR: 99875.0, CHGTIME: '2026-08-20T16:44:00' },
  { LOADID: 'LOAD8', LOADSEGMENT: 'VBAK', SEGMENT: 'SEG1', CHANGEPOINTER: '1', CHANGEDMODE: 'INSERT', VBELN: '0012345684', KUNNR: '100002', NETWR: 12050.0, CHGTIME: '2026-09-05T09:30:00' }
]

/* Delta extraction log — mirrors ODQMON / RSODS_OPLOGDEL style rows */
export const DELTA_QUEUE = [
  { SEQ: '0000000001', SOURCE: 'S4H_SALES', TABLE: 'VBAK', OP: 'INSERT', VBELN: '0012345678', TS: '2026-08-03 08:12:00', DELTA: 'Initial' },
  { SEQ: '0000000002', SOURCE: 'S4H_SALES', TABLE: 'VBAK', OP: 'UPDATE', VBELN: '0012345679', TS: '2026-08-04 11:40:00', DELTA: '2026-08-04 11:40:00' },
  { SEQ: '0000000003', SOURCE: 'S4H_SALES', TABLE: 'VBAK', OP: 'UPDATE', VBELN: '0012345679', TS: '2026-08-09 14:18:00', DELTA: '2026-08-09 14:18:00' },
  { SEQ: '0000000004', SOURCE: 'S4H_SALES', TABLE: 'VBAK', OP: 'DELETE', VBELN: '0012345679', TS: '2026-08-20 16:44:00', DELTA: '2026-08-20 16:44:00' },
  { SEQ: '0000000005', SOURCE: 'S4H_SALES', TABLE: 'VBAK', OP: 'UPDATE', VBELN: '0012345678', TS: '2026-08-12 10:05:00', DELTA: '2026-08-12 10:05:00' },
  { SEQ: '0000000006', SOURCE: 'S4H_SALES', TABLE: 'VBAK', OP: 'INSERT', VBELN: '0012345684', TS: '2026-09-05 09:30:00', DELTA: '2026-09-05 09:30:00' }
]

/* ------------------------------------------------------------------ */
/* ClearSpring Water — fictional bottled water maker & distributor      */
/* Used by Level 0 and later ClearSpring lessons. Separate from the     */
/* legacy industrial sample tables above so existing labs are unchanged.*/
/* ------------------------------------------------------------------ */
export const CS_SALES_ORDER = [
  { VBELN: 'CS-900001', KUNNR: 'CS-CUST-01', NAME1: 'Northgate Grocers', MATNR: 'CS-WTR-24', MAKTX: 'ClearSpring Still Water 24x500ml', KWMENG: 40, NETWR: 960.00, WAERK: 'USD', ERDAT: '2026-10-05', STATUS: 'Open' }
]

export const CS_EVENT_LOG = [
  { STEP: 1, BUSINESS_ACTION: 'Northgate Grocers orders 40 cases', SAP_NAME: 'Sales Order', DOCUMENT: 'CS-900001', DATA_CHANGE: 'Demand recorded; no stock moved yet' },
  { STEP: 2, BUSINESS_ACTION: 'Warehouse picks and stages 40 cases', SAP_NAME: 'Delivery', DOCUMENT: 'CS-DEL-80001', DATA_CHANGE: 'Shipment planned; stock still ours' },
  { STEP: 3, BUSINESS_ACTION: 'Truck leaves; stock leaves our warehouse', SAP_NAME: 'Goods Issue', DOCUMENT: 'CS-DEL-80001', DATA_CHANGE: 'Inventory decreases; goods in transit' },
  { STEP: 4, BUSINESS_ACTION: 'We send the invoice for 40 cases', SAP_NAME: 'Billing Document', DOCUMENT: 'CS-INV-900001', DATA_CHANGE: 'Revenue and receivable created' },
  { STEP: 5, BUSINESS_ACTION: 'Northgate pays the invoice', SAP_NAME: 'Payment / Accounting Document', DOCUMENT: 'CS-PAY-70001', DATA_CHANGE: 'Cash received; receivable cleared' }
]

export const CS_REPL_SOURCE = [
  { VBELN: 'CS-900001', KUNNR: 'CS-CUST-01', MATNR: 'CS-WTR-24', KWMENG: 40, NETWR: 960.00, CHGTIME: '2026-10-05 09:15:00', OP: 'INSERT' },
  { VBELN: 'CS-900002', KUNNR: 'CS-CUST-02', MATNR: 'CS-WTR-12', KWMENG: 25, NETWR: 412.50, CHGTIME: '2026-10-05 10:40:00', OP: 'INSERT' },
  { VBELN: 'CS-900003', KUNNR: 'CS-CUST-03', MATNR: 'CS-WTR-24', KWMENG: 15, NETWR: 360.00, CHGTIME: '2026-10-05 14:05:00', OP: 'INSERT' }
]

/* ------------------------------------------------------------------ */
/* Table catalog                                                       */
/* ------------------------------------------------------------------ */
export const TABLES = { MARA, MAKT, T001W, KNA1, VBAK, VBAP, VBAK_LOG, DELTA_QUEUE }
export const CLEARSPRING_TABLES = { CS_SALES_ORDER, CS_EVENT_LOG, CS_REPL_SOURCE }

export const TABLE_DOCS = {
  MARA: { label: 'Material master (general)', rows: MARA.length, cols: ['MANDT','MATNR','ERSTMAT','MATKL','MEINS','BRGEW','NTGEW','GEWEI','MTART','BGGRP','LVORM','SPART','EXTRAWE','ZUSCHL','VPRSV','BKLAS'], notes: ['LVORM = "Deletion flag" (X means flagged for deletion, NOT physically deleted).','MANDT = client; always filter MANDT = \'300\' when replicating multi-client systems.','MATKL = material group — handy for coarse categorisation in models.'] },
  MAKT: { label: 'Material descriptions', rows: MAKT.length, cols: ['MANDT','MATNR','SPRAS','MAKTX'], notes: ['Language-dependent: join on MATNR AND SPRAS = \'E\' for English texts, or you will fan out.'] },
  T001W: { label: 'Plant / branch', rows: T001W.length, cols: ['MANDT','WERKS','NAME1','LAND1','REGIO','VKORG'], notes: ['WERKS = plant. Link to MARC/MARD for stock, or to VBAP for item shipping plant.'] },
  KNA1: { label: 'Customer master (general)', rows: KNA1.length, cols: ['MANDT','KUNNR','NAME1','LAND1','REGIO','ORT01','PSTLZ','KTOKD','VSBED','SPERR','STCEG','COUNTRY'], notes: ['SPERR = "Deletion / central posting block" — X means the customer is blocked.','Address data is in ADRC in S/4HANA; KNA1 keeps only a few fields now (Cockpit reduction).'] },
  VBAK: { label: 'Sales document header', rows: VBAK.length, cols: ['MANDT','VBELN','AUART','VKORG','VTWEG','SPART','KUNNR','ERDAT','VSTEL','WAERK','NETWR','FKDAT','VBTYP','LFSTA','ABGRU'], notes: ['AUART = order type (OR standard, BF inquiry→order, CR credit memo, DR delivery-related).','NETWR = net value of the WHOLE document in WAERK currency — do NOT sum it at item level.'] },
  VBAP: { label: 'Sales document item', rows: VBAP.length, cols: ['MANDT','VBELN','POSNR','MATNR','WERKS','KWMENG','NETWR','NETPR','WMENG','MEINS','VRKME','ABGRU','MATKL','SPART'], notes: ['VBELN + POSNR is the key. Join VBAK.VBELN = VBAP.VBELN only.','KWMENG = ordered qty, WMENG = billed qty. Difference = open delivery.'] },
  VBAK_LOG: { label: 'Header change log (CDC source)', rows: VBAK_LOG.length, cols: ['LOADID','LOADSEGMENT','SEGMENT','CHANGEPOINTER','CHANGEDMODE','VBELN','KUNNR','NETWR','CHGTIME'], notes: ['CHANGEPOINTER: 1 = Insert, 2 = Update, 3 = Delete. Used by Replication Flows CDC.'] },
  DELTA_QUEUE: { label: 'Delta / ODQ queue extract (simulated)', rows: DELTA_QUEUE.length, cols: ['SEQ','SOURCE','TABLE','OP','VBELN','TS','DELTA'], notes: ['Simplified teaching representation of an ODQ-style queue; ODQMON applies only to ODQ/ODP-based extractor paths, not every Replication Flow.'] }
}

/* ------------------------------------------------------------------ */
/* SQL engine (AlaSQL)                                                 */
/* ------------------------------------------------------------------ */
alasql.options.flatOptions = { flatten: 0 }

function ensureTables() {
  for (const [name, rows] of Object.entries(TABLES)) {
    alasql(`DROP TABLE IF EXISTS ${name}`)
    if (!rows.length) {
      alasql(`CREATE TABLE ${name} (placeholder TEXT)`)
      continue
    }
    // Union the key sets so no row can drop a column (guards against typo'd seeds).
    const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))]
    const defs = cols.map((c) => {
      const sample = rows.map((r) => r[c]).find((v) => v !== undefined && v !== null)
      const type = typeof sample === 'number' ? 'REAL' : 'TEXT'
      return `"${c}" ${type}`
    })
    alasql(`CREATE TABLE ${name} (${defs.join(', ')})`)
    const sel = cols.map((c) => `"${c}"`).join(', ')
    // One statement per row: AlaSQL's multi-row VALUES binding is unreliable
    // for wide tables and would make seeding fail silently.
    for (const r of rows) {
      const vals = cols.map((c) => (r[c] === undefined ? null : r[c]))
      alasql(`INSERT INTO ${name} (${sel}) VALUES (${vals.map(() => '?').join(', ')})`, vals)
    }
  }
}
ensureTables()

let runCount = 0
export function runSQL(sql) {
  runCount += 1
  return alasql(sql)
}

/**
 * Build an isolated, in-memory AlaSQL database seeded from the sample tables.
 * Used by the CDC simulator so mutations never touch the global sandbox tables
 * and "Reset" is a clean re-seed.
 */
export function createSandboxDb(seedNames = ['VBAK', 'VBAK_LOG', 'DELTA_QUEUE']) {
  const db = new alasql.Database()
  for (const name of seedNames) {
    // VBAK_TARGET is an empty replica created on demand by the CDC simulator.
    if (name === 'VBAK_TARGET') {
      db.exec('CREATE TABLE VBAK_TARGET (VBELN TEXT, AUART TEXT, KUNNR TEXT, NETWR REAL, LFSTA TEXT)')
      continue
    }
    const rows = TABLES[name] || CLEARSPRING_TABLES[name] || []
    if (!rows.length) {
      db.exec(`CREATE TABLE ${name} (placeholder TEXT)`)
      continue
    }
    const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))]
    const defs = cols.map((c) => {
      const sample = rows.map((r) => r[c]).find((v) => v !== undefined && v !== null)
      return `"${c}" ${typeof sample === 'number' ? 'REAL' : 'TEXT'}`
    })
    db.exec(`CREATE TABLE ${name} (${defs.join(', ')})`)
    const sel = cols.map((c) => `"${c}"`).join(', ')
    for (const r of rows) {
      const vals = cols.map((c) => (r[c] === undefined ? null : r[c]))
      db.exec(`INSERT INTO ${name} (${sel}) VALUES (${vals.map(() => '?').join(', ')})`, vals)
    }
  }
  return db
}

/** Run a statement (SELECT or mutation) against a sandbox db created above. */
export function execOn(db, sql, params = []) {
  return db.exec(sql, params)
}

/** Reset all sample tables to their seed data. */
export function resetTables() {
  ensureTables()
}

/** Pretty-print a result set for the sandbox table. */
export function formatCell(v) {
  if (v === null || v === undefined) return ''
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : v.toFixed(2)
  return String(v)
}

export const SAMPLE_QUERIES = [
  {
    title: '1. Sales order value by customer',
    sql: `SELECT v.KUNNR,
       k.NAME1,
       COUNT(DISTINCT v.VBELN) AS orders,
       SUM(i.NETWR)            AS item_value
FROM   VBAK v
JOIN   VBAP i ON i.VBELN = v.VBELN
LEFT JOIN KNA1 k ON k.KUNNR = v.KUNNR
WHERE  v.MANDT = '300' AND v.AUART = 'OR'
GROUP BY v.KUNNR, k.NAME1
ORDER BY item_value DESC`
  },
  {
    title: '2. Ordered vs billed open quantity',
    sql: `SELECT i.MATNR,
       m.MAKTX,
       SUM(i.KWMENG) AS ordered_qty,
       SUM(i.WMENG)  AS billed_qty,
       SUM(i.KWMENG) - SUM(i.WMENG) AS open_qty
FROM   VBAP i
JOIN   MAKT m ON m.MATNR = i.MATNR AND m.SPRAS = 'E'
GROUP BY i.MATNR, m.MAKTX
HAVING SUM(i.KWMENG) - SUM(i.WMENG) > 0`
  },
  {
    title: '3. Materials missing a description (anti-join)',
    sql: `SELECT m.MATNR, m.MTART, m.MATKL
FROM   MARA m
LEFT JOIN MAKT t ON t.MATNR = m.MATNR AND t.SPRAS = 'E'
WHERE  m.MANDT = '300' AND t.MAKTX IS NULL`
  },
  {
    title: '4. Revenue by plant country (3-table join)',
    sql: `SELECT w.LAND1,
       w.NAME1 AS plant,
       SUM(i.NETWR) AS net_value,
       COUNT(*) AS items
FROM   VBAP i
JOIN   VBAK h ON h.VBELN = i.VBELN
JOIN   T001W w ON w.WERKS = i.WERKS
GROUP BY w.LAND1, w.NAME1
ORDER BY net_value DESC`
  },
  {
    title: '5. CDC delta since last load',
    sql: `SELECT CHANGEPOINTER, CHANGEDMODE, COUNT(*) AS records
FROM   VBAK_LOG
WHERE  CHGTIME > '2026-08-10T00:00:00'
GROUP BY CHANGEPOINTER, CHANGEDMODE
ORDER BY CHANGEPOINTER`
  }
]