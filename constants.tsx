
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
      name: '2. อัตราการบ่งชี้ผู้ป่วยผิดพลาดในการให้เลือด',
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
      name: '3. อัตราการตรวจสอบชื่อสกุลและวันเดือนปีเกิดของผู้ป่วยก่อนการจองเลือด',
      source: 'Tracer', unit: 'ร้อยละ', type: 'Tracer', threshold: 100, interpretation: 'Higher is better', totalAverage: 100,
      data: createDetailedData25(Array(12).fill(100), [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]),
      historical: {
        2565: { year: 2565, value: 'N/A' },
        2566: { year: 2566, value: '100% (120/120) (Aug-Dec)' },
        2567: { year: 2567, value: '100% (120/120)' },
        2568: { year: 2568, value: '100% (59/59)' }
      }
    },
    {
      id: 4,
      name: '4. อัตราการ Cosign ที่ sticker ข้อมูลผู้ป่วยที่ข้าง tube เลือด ก่อนเจาะเลือดผู้ป่วย',
      source: 'Tracer', unit: 'อัตราส่วน', type: 'Tracer', threshold: 100, interpretation: 'Higher is better', totalAverage: 82.61,
      data: createDetailedData25([66.67, 75, 75, 75, 100, 100, 100, 75, 75, 75, 100, 75], [3, 4, 4, 4, 4, 4, 5, 4, 4, 4, 2, 4]),
      historical: {
        2565: { year: 2565, value: 'N/A' },
        2566: { year: 2566, value: '52.94% (9/17) (Aug-Dec)' },
        2567: { year: 2567, value: '75.00% (36/48)' },
        2568: { year: 2568, value: '80.95% (38/46)' }
      }
    },
    {
      id: 5,
      name: '5. อัตราการยืนยันความถูกต้องของชื่อสกุลและวันเดือนปีเกิดของผู้ป่วยก่อนส่ง specimen จองเลือดไปยังห้อง lab',
      source: 'Tracer', unit: 'ร้อยละ', type: 'Tracer', threshold: 100, interpretation: 'Higher is better', totalAverage: 100,
      data: createDetailedData25(Array(12).fill(100), [4, 4, 4, 4, 3, 4, 4, 4, 3, 4, 4, 4]),
      historical: {
        2565: { year: 2565, value: 'N/A' },
        2566: { year: 2566, value: '100% (17/17) (Aug-Dec)' },
        2567: { year: 2567, value: '100% (48/48)' },
        2568: { year: 2568, value: '100% (46/46)' }
      }
    },
    {
      id: 6,
      name: '6. อัตราการสุ่มตรวจสอบความถูกต้องของใบรับเลือด ใบคล้องเลือด และถุงเลือด ร่วมกันระหว่างนักเทคนิคการแพทย์และผู้รับเลือด',
      source: 'MR Audit', unit: 'อัตราส่วน', type: 'MR Audit', threshold: 100, interpretation: 'Higher is better', totalAverage: 97.5,
      data: createDetailedData25([90, 100, 100, 100, 100, 100, 90, 100, 100, 100, 90, 100], [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]),
      historical: {
        2565: { year: 2565, value: '99.17% (120/121)' },
        2566: { year: 2566, value: '100% (120/120)' },
        2567: { year: 2567, value: '95% (114/120)' },
        2568: { year: 2568, value: '97.5% (49/50)' }
      }
    },
    {
      id: 7,
      name: '7. อัตราการสุ่มตรวจสอบความถูกต้องของคำสั่งรักษาแพทย์ ชื่อ-สกุล DOB ใบรับ/คล้องเลือด ถุงเลือด ประเภท กรุ๊ป หมายเลข วันบรรจุ/หมดอายุ ระหว่างพยาบาล 2 ท่าน',
      source: 'MR Audit', unit: 'ร้อยละ', type: 'MR Audit', threshold: 100, interpretation: 'Higher is better', totalAverage: 96.67,
      data: createDetailedData25([80, 100, 100, 100, 90, 100, 100, 100, 100, 90, 100, 100], [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]),
      historical: {
        2565: { year: 2565, value: '84.30% (102/121)' },
        2566: { year: 2566, value: '90% (108/120)' },
        2567: { year: 2567, value: '92.50% (111/120)' },
        2568: { year: 2568, value: '91.67% (55/60)' }
      }
    },
    {
      id: 8,
      name: '8. อุบัติการณ์ Near miss จากการ cross check ระหว่างเทคนิคการแพทย์ 2 ท่าน/พยาบาล 2 ท่าน ก่อนให้เลือด',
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
      id: 9,
      name: '9. อัตราการวัดสัญญาณชีพ หลังให้เลือด 15 นาที X 2 ครั้ง, 30 นาที X 2 ครั้ง, ทุก 1 ชั่วโมง จนกว่าเลือดจะหมด และเมื่อเลือดหมด',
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
    const janVal = ind.id === 4 ? 75 : ind.id === 9 ? 80 : 100;
    const janDenom = ind.id === 1 || ind.id === 2 || ind.id === 8 ? 0 : 10;
    return {
      ...ind,
      data: createData26(janVal, janDenom),
      totalAverage: janVal
    };
  })
};

export const INITIAL_DATA = DATA_2569;
