
import { DashboardData, KPIIndicator, MonthlyData } from './types';

export const ENGLISH_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

// Helper to create incidence data (always 0)
const createIncidenceData = (yearSuffix: string) => {
  if (yearSuffix === '26') {
    return [{ month: `Jan 26`, value: 0, target: 0 }];
  }
  return ENGLISH_MONTHS.map(m => ({ month: `${m} ${yearSuffix}`, value: 0, target: 0 }));
};

// Helper to create percentage data with numerators and denominators
const createDetailedData25 = (values: number[], denominators: number[], target: number = 100): MonthlyData[] => 
  values.map((v, i) => ({ 
    month: `${ENGLISH_MONTHS[i]} 25`, 
    value: v, 
    target,
    denominator: denominators[i],
    numerator: Math.round((v / 100) * denominators[i])
  }));

const createData26 = (janValue: number, denominator: number, target: number = 100): MonthlyData[] => {
  return [{ 
    month: `Jan 26`, 
    value: janValue, 
    target, 
    numerator: Math.round((janValue / 100) * denominator),
    denominator 
  }];
};

export const DATA_2568: DashboardData = {
  patientCount: createDetailedData25([65, 75, 65, 62, 53, 41, 63, 46, 49, 46, 73, 90], Array(12).fill(100), 0),
  bloodUnits: createDetailedData25([223, 331, 359, 290, 218, 431, 224, 204, 132, 208, 266, 373], Array(12).fill(500), 0),
  indicators: [
    {
      id: 1,
      name: '1. อุบัติการณ์การให้เลือดผิดหมู่ ผิดคน ผิดชนิด',
      source: 'Incidence', unit: 'ครั้ง', type: 'Incidence', threshold: 0, interpretation: 'Lower is better', totalAverage: 0,
      data: createIncidenceData('25'),
      historical: {
        2565: { year: 2565, value: '0 (0/663 ราย)' },
        2566: { year: 2566, value: '0 (0/778 ราย)' },
        2567: { year: 2567, value: '0 (0/761 ราย)' },
        2568: { year: 2568, value: '0 (0/728 ราย)' }
      }
    },
    {
      id: 2,
      name: '2. อุบัติการณ์การบ่งชี้ผู้ป่วยผิดพลาดในการให้เลือด',
      source: 'Incidence', unit: 'ครั้ง', type: 'Incidence', threshold: 0, interpretation: 'Lower is better', totalAverage: 0,
      data: createIncidenceData('25'),
      historical: {
        2565: { year: 2565, value: '0 (0/663 ราย)' },
        2566: { year: 2566, value: '0 (0/778 ราย)' },
        2567: { year: 2567, value: '0 (0/761 ราย)' },
        2568: { year: 2568, value: '0 (0/728 ราย)' }
      }
    },
    {
      id: 3,
      name: '3. อุบัติการณ์ Near miss จากการให้เลือดผิดคน ผิดหมู่ ผิดชนิด',
      source: 'Incidence / Tracer', unit: 'ครั้ง', type: 'Incidence', threshold: 0, interpretation: 'Lower is better', totalAverage: 0,
      data: createIncidenceData('25'),
      historical: {
        2565: { year: 2565, value: '0' },
        2566: { year: 2566, value: '0' },
        2567: { year: 2567, value: '0' },
        2568: { year: 2568, value: '0' }
      }
    },
    {
      id: 4,
      name: '4. อัตราผู้ป่วยเกิดปฏิกิริยาหลังการให้เลือดต่อผู้ป่วยทั้งหมด (Rate of patients who developed blood transfusion reactions)',
      source: 'Incidence', unit: 'ร้อยละ', type: 'Incidence', threshold: 0, interpretation: 'Lower is better', totalAverage: 0,
      data: createIncidenceData('25'),
      historical: {
        2568: { year: 2568, value: '0% (0/728 ราย)' }
      }
    },
    {
      id: 5,
      name: '5. อัตราการเกิดปฏิกิริยาหลังการให้เลือดทั้งหมด (Rate of blood transfusion reactions)',
      source: 'Incidence', unit: 'ร้อยละ', type: 'Incidence', threshold: 0, interpretation: 'Lower is better', totalAverage: 0,
      data: createIncidenceData('25'),
      historical: {
        2568: { year: 2568, value: '0% (0/3259 ยูนิต)' }
      }
    },
    {
      id: 6,
      name: '6. อัตราการตรวจสอบชื่อสกุลและวันเดือนปีเกิดของผู้ป่วยก่อนการจองเลือด',
      source: 'Tracer (Nurse)', unit: 'ร้อยละ', type: 'Tracer', threshold: 100, interpretation: 'Higher is better', totalAverage: 100,
      data: createDetailedData25(Array(12).fill(100), [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 4]),
      historical: {
        2565: { year: 2565, value: 'N/A' },
        2566: { year: 2566, value: '100% (120/120) (Aug-Dec)' },
        2567: { year: 2567, value: '100% (120/120)' },
        2568: { year: 2568, value: '100% (59/59)' }
      }
    },
    {
      id: 7,
      name: '7. อัตราการ Cosign ที่ sticker ข้อมูลผู้ป่วยที่ข้าง tube เลือด ก่อนเจาะเลือดผู้ป่วย',
      source: 'Tracer (Nurse)', unit: 'อัตราส่วน', type: 'Tracer', threshold: 100, interpretation: 'Higher is better', totalAverage: 80.95,
      data: createDetailedData25([66.67, 75, 75, 66.67, 100, 66.67, 100, 66.67, 100, 66.67, 100, 75], [3, 4, 4, 3, 4, 3, 4, 3, 4, 3, 3, 4]),
      historical: {
        2565: { year: 2565, value: 'N/A' },
        2566: { year: 2566, value: '52.94% (9/17) (Aug-Dec)' },
        2567: { year: 2567, value: '75.00% (36/48)' },
        2568: { year: 2568, value: '80.95% (34/42)' }
      }
    },
    {
      id: 8,
      name: '8. อัตราการยืนยันความถูกต้องของชื่อสกุลและวันเดือนปีเกิดของผู้ป่วยก่อนส่ง specimen จองเลือดไปยังห้อง lab',
      source: 'Tracer (Nurse)', unit: 'ร้อยละ', type: 'Tracer', threshold: 100, interpretation: 'Higher is better', totalAverage: 100,
      data: createDetailedData25(Array(12).fill(100), [4, 4, 4, 4, 3, 4, 4, 4, 3, 4, 4, 4]),
      historical: {
        2565: { year: 2565, value: 'N/A' },
        2566: { year: 2566, value: '100% (17/17) (Aug-Dec)' },
        2567: { year: 2567, value: '100% (48/48)' },
        2568: { year: 2568, value: '100% (46/46)' }
      }
    },
    {
      id: 9,
      name: '9. อัตราการ Co-sign ที่ sticker บน Separate tube ที่ทำการแยกซีรั่มจาก Primary tube ของนักเทคนิคการแพทย์ที่ตรวจวิเคราะห์',
      source: 'Tracer (Lab)', unit: 'ร้อยละ', type: 'Tracer', threshold: 100, interpretation: 'Higher is better', totalAverage: 0,
      data: [],
      historical: {
        2568: { year: 2568, value: 'N/A' }
      }
    },
    {
      id: 10,
      name: '10. อัตราการตรวจวิเคราะห์ Blood grouping ระหว่างนักเทคนิคการแพทย์ 2 ท่าน',
      source: 'Tracer (Lab)', unit: 'ร้อยละ', type: 'Tracer', threshold: 100, interpretation: 'Higher is better', totalAverage: 0,
      data: [],
      historical: {
        2568: { year: 2568, value: 'N/A' }
      }
    },
    {
      id: 11,
      name: '11. อัตราการตรวจสอบความถูกต้องของการอ่านผลการ Crossmatch ระหว่างนักเทคนิคการแพทย์ 2 ท่าน',
      source: 'Tracer (Lab)', unit: 'ร้อยละ', type: 'Tracer', threshold: 100, interpretation: 'Higher is better', totalAverage: 0,
      data: [],
      historical: {
        2568: { year: 2568, value: 'N/A' }
      }
    },
    {
      id: 12,
      name: '12. อัตราการ Co-sign บน Work sheet blood bank ในกระบวนการจ่ายผลิตภัณฑ์เลือด ระหว่างนักเทคนิคการแพทย์ 2 ท่าน',
      source: 'Tracer (Lab)', unit: 'ร้อยละ', type: 'Tracer', threshold: 100, interpretation: 'Higher is better', totalAverage: 0,
      data: [],
      historical: {
        2568: { year: 2568, value: 'N/A' }
      }
    },
    {
      id: 13,
      name: '13. ขั้นตอนการขอรับเลือดจากห้องปฏิบัติการ อัตราการตรวจสอบความถูกต้องในใบรับเลือด ใบคล้องเลือด และถุงเลือด ร่วมกันระหว่างนักเทคนิคการแพทย์และผู้รับเลือด',
      source: 'MR Audit', unit: 'อัตราส่วน', type: 'MR Audit', threshold: 100, interpretation: 'Higher is better', totalAverage: 97.5,
      data: createDetailedData25([90, 100, 100, 100, 100, 100, 90, 100, 100, 100, 90, 100], [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]),
      historical: {
        2565: { year: 2565, value: '99.17% (120/121)' },
        2566: { year: 2566, value: '100% (120/120)' },
        2567: { year: 2567, value: '95% (114/120)' },
        2568: { year: 2568, value: '97.5% (117/120)' }
      }
    },
    {
      id: 14,
      name: '14. ขั้นตอนการตรวจสอบเลือดก่อนให้เลือด อัตราการตรวจสอบความถูกต้องของคำสั่งรักษาของแพทย์ ชื่อ-สกุล วันเดือนปีเกิด (DOB) ของผู้ป่วย ในใบรับเลือด ในใบคล้องเลือด ถุงเลือด ประเภทของเลือด กรุ๊ปเลือด ABO, Rh, Blood number วันบรรจุ และวันหมดอายุที่จัดเตรียม ระหว่างพยาบาล 2 ท่าน',
      source: 'MR Audit', unit: 'ร้อยละ', type: 'MR Audit', threshold: 100, interpretation: 'Higher is better', totalAverage: 91.67,
      data: createDetailedData25([80, 100, 100, 100, 80, 100, 100, 100, 100, 80, 80, 80], [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]),
      historical: {
        2565: { year: 2565, value: '84.30% (102/121)' },
        2566: { year: 2566, value: '90% (108/120)' },
        2567: { year: 2567, value: '92.50% (111/120)' },
        2568: { year: 2568, value: '91.67% (55/60)' }
      }
    },
    {
      id: 15,
      name: '15. อัตราการวัดสัญญาณชีพ หลังให้เลือด 15 นาที X 2 ครั้ง, 30 นาที X 2 ครั้ง, ทุก 1 ชั่วโมง จนกว่าเลือดจะหมด และเมื่อเลือดหมด',
      source: 'MR Audit / Tracer', unit: 'ร้อยละ', type: 'MR Audit', threshold: 100, interpretation: 'Higher is better', totalAverage: 70.83,
      data: createDetailedData25([60, 80, 90, 50, 80, 80, 70, 60, 80, 60, 70, 70], [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]),
      historical: {
        2565: { year: 2565, value: 'N/A' },
        2566: { year: 2566, value: 'N/A' },
        2567: { year: 2567, value: 'N/A' },
        2568: { year: 2568, value: '70.83% (85/120)' }
      }
    }
  ]
};

export const DATA_2569: DashboardData = {
  patientCount: createData26(77, 100),
  bloodUnits: createData26(267, 500),
  indicators: DATA_2568.indicators.map(ind => {
    const janVal = (ind.id >= 1 && ind.id <= 5) ? 0 : (ind.id === 7 ? 75 : ind.id === 15 ? 80 : 100);
    const janDenom = 
      (ind.id >= 1 && ind.id <= 4) ? 77 : 
      (ind.id === 5) ? 267 :
      (ind.id >= 6 && ind.id <= 8) ? 4 :
      (ind.id >= 9 && ind.id <= 10) ? 35 :
      (ind.id >= 11 && ind.id <= 12) ? 170 : 10;
    return {
      ...ind,
      data: createData26(janVal, janDenom),
      totalAverage: janVal
    };
  })
};

export const INITIAL_DATA = DATA_2569;
