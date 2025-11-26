/**
 * Script to add tuition fee information directly to the knowledge base
 * 
 * Usage: 
 *   1. Edit the FEE_INFO object below with actual BUBT fee information
 *   2. Run: node scripts/add-fee-info.js
 */

require('dotenv').config();
const axios = require('axios');

const API_URL = 'http://localhost:5000/api/add-text';

const FEE_INFO = `
BUBT FEE STRUCTURE - SPRING 2026
Official Fee Structure Document (Spring 2026)

UNDERGRADUATE PROGRAMS - COMPLETE FEE STRUCTURE

1. BBA (Bachelor of Business Administration)
- Total Credits: 132
- Per Credit: Tk 3,350
- Total Semesters: 12
- Total Cost: Tk 554,540
- First Semester: Tk 55,070
- Other Semesters: Tk 48,420
- Admission Fee & ID Card: Tk 10,200
- At the time of Admission: Tk 25,600

2. B.A. (Hons.) in English
- Total Credits: 130
- Per Credit: Tk 2,400
- Total Semesters: 12
- Total Cost: Tk 422,300
- First Semester: Tk 53,550
- Other Semesters: Tk 36,850
- Admission Fee & ID Card: Tk 10,200
- At the time of Admission: Tk 20,600

3. B.Sc. (Hons.) in Economics
- Total Credits: 130
- Per Credit: Tk 1,950
- Total Semesters: 12
- Total Cost: Tk 365,840
- First Semester: Tk 48,320
- Other Semesters: Tk 31,620
- Admission Fee & ID Card: Tk 10,200
- At the time of Admission: Tk 20,600

4. B.Sc. in CSE (Computer Science & Engineering)
- Total Credits: 154
- Per Credit: Tk 3,350
- Total Semesters: 12
- Total Cost: Tk 642,160
- First Semester: Tk 67,955
- Other Semesters: Tk 51,255
- Admission Fee & ID Card: Tk 10,200
- At the time of Admission: Tk 25,600

5. B.Sc. in EEE (Electrical & Electronic Engineering)
- Total Credits: 142
- Per Credit: Tk 2,950
- Total Semesters: 12
- Total Cost: Tk 550,800
- First Semester: Tk 60,475
- Other Semesters: Tk 54,100
- Admission Fee & ID Card: Tk 10,200
- At the time of Admission: Tk 20,600

6. B.Sc. in Textile Engineering
- Total Credits: 147
- Per Credit: Tk 2,500
- Total Semesters: 12
- Total Cost: Tk 504,200
- First Semester: Tk 61,950
- Other Semesters: Tk 47,750
- Admission Fee & ID Card: Tk 10,200
- At the time of Admission: Tk 20,600

7. B.Sc. in Civil Engineering
- Total Credits: 150
- Per Credit: Tk 2,550
- Total Semesters: 12
- Total Cost: Tk 508,760
- First Semester: Tk 59,230
- Other Semesters: Tk 47,630
- Admission Fee & ID Card: Tk 10,200
- At the time of Admission: Tk 20,600

8. B.Sc. in CSE (Diploma Holders)
- Total Credits: 139
- Per Credit: Tk 1,550
- Total Semesters: 12
- Total Cost: Tk 336,710
- First Semester: Tk 40,455
- Other Semesters: Tk 28,755
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

9. B.Sc. in EEE (Diploma Holders)
- Total Credits: 130
- Per Credit: Tk 1,550
- Total Semesters: 12
- Total Cost: Tk 328,400
- First Semester: Tk 42,475
- Other Semesters: Tk 30,775
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

10. B.Sc. in Textile Engineering (Diploma Holders)
- Total Credits: 130
- Per Credit: Tk 1,550
- Total Semesters: 12
- Total Cost: Tk 313,160
- First Semester: Tk 41,205
- Other Semesters: Tk 29,505
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

11. B.Sc. in Civil Engineering (Diploma Holders)
- Total Credits: 133
- Per Credit: Tk 1,550
- Total Semesters: 12
- Total Cost: Tk 327,410
- First Semester: Tk 38,905
- Other Semesters: Tk 26,430
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

12. LL.B. (Hons.) - Bachelor of Laws
- Total Credits: 147
- Per Credit: Tk 3,650
- Total Semesters: 8
- Total Cost: Tk 646,890
- First Semester: Tk 90,830
- Other Semesters: Tk 88,730
- Admission Fee & ID Card: Tk 10,200
- At the time of Admission: Tk 50,000

GRADUATE PROGRAMS - COMPLETE FEE STRUCTURE

1. MBA (Master of Business Administration)
- Total Credits: 66
- Per Credit: Tk 2,750
- Total Semesters: 6
- Total Cost: Tk 239,520
- First Semester: Tk 51,920
- Other Semesters: Tk 49,470
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

2. EMBA (Executive MBA)
- Total Credits: 45
- Per Credit: Tk 2,750
- Total Semesters: 4
- Total Cost: Tk 169,410
- First Semester: Tk 52,940
- Other Semesters: Tk 50,490
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

3. MBM (Master of Business Management)
- Total Credits: 67
- Per Credit: Tk 2,750
- Total Semesters: 6
- Total Cost: Tk 242,270
- First Semester: Tk 51,920
- Other Semesters: Tk 49,470
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

4. Master of Arts (M.A.) in English
- Total Credits: 40
- Per Credit: Tk 1,500
- Total Semesters: 4
- Total Cost: Tk 104,940
- First Semester: Tk 37,760
- Other Semesters: Tk 31,560
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

5. M.A. in English Language Teaching (ELT)
- Total Credits: 40
- Per Credit: Tk 1,500
- Total Semesters: 4
- Total Cost: Tk 104,940
- First Semester: Tk 37,760
- Other Semesters: Tk 31,560
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

6. M.Sc. in Economics
- Total Credits: 40
- Per Credit: Tk 1,500
- Total Semesters: 4
- Total Cost: Tk 105,660
- First Semester: Tk 37,940
- Other Semesters: Tk 31,740
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

7. LLM (One Year) - Master of Laws
- Total Credits: 41
- Per Credit: Tk 1,650
- Total Semesters: 2
- Total Cost: Tk 100,510
- First Semester: Tk 55,780
- Other Semesters: Tk 46,730
- Admission Fee & ID Card: Tk 5,200
- At the time of Admission: Tk 15,600

ADDITIONAL FEES (APPLIES TO ALL PROGRAMS)
- Caution Money/Security Money: Tk 3,000 (Undergraduate) / Tk 2,000 (Graduate) - Refundable
- Other Activity Fee: Tk 3,000 (Non-Refundable) - to be paid with 1st Semester fees
- Other Semester costs will depend on the number of credits offered
- The university authorities have the right to revise the fee structure on a semester basis
- Admission Fee is Non-Refundable

ADMISSION REQUIREMENTS

UNDERGRADUATE PROGRAMS
- GPA: Minimum 2.50 in both SSC and HSC, OR combined GPA of 6.00 if one is below 2.00
- 'O' and 'A' Levels: At least 5 subjects in 'O' Level and 2 in 'A' Level. 4 subjects with B grade and 3 with C grade required. No "E" grade will be considered
- Freedom Fighters' Children: Minimum GPA of 5.00 in SSC and HSC with official proof
- Science Background Required: Math and Physics for CSE/EEE; Math, Physics, and Chemistry for Textile/Civil Engineering

GRADUATE PROGRAMS
- Bachelor's Degree: Minimum CGPA of 2.00 from a recognized university
- EMBA: Minimum 2 years of work experience certificate required

REQUIRED DOCUMENTS FOR ADMISSION
- Photocopies of SSC/O-Level, HSC/A-Level / Diploma, Bachelor Degree (for Master's Admission) or Equivalent Examination Certificates, Mark Sheets, SSC Registration Card/Statement of Entry and NID/Birth Certificate (one copy each)
- Two passport size recent color photographs (studio lab print with white background for ID card)

GENERAL PAYMENT POLICY (APPLIES TO ALL PROGRAMS)
- New students: Pay the "At the time of Admission" amount shown in the fee structure
- Existing students: Pay according to semester fee schedule
- Payment methods: Pay order, cash, Bkash, Rocket, or SSL Commerce (using prescribed money receipt from Accounts Section)
- Other Semester costs will depend on the number of credits offered
- The university authorities have the right to revise the fee structure on a semester basis

SCHOLARSHIPS & WAIVERS - SPRING 2026

SSC & HSC RESULT BASED SCHOLARSHIPS
- GPA 10.00: 100% scholarship
- GPA 9.50-9.99: 50% scholarship
- GPA 9.00-9.49: 25% scholarship

SPECIAL WAIVERS (Conditions Apply)
- Poor & Meritorious: 10% - 100% waiver
- Siblings: 25% waiver (each sibling)
- Son/Daughter of Freedom Fighters: 100% waiver
- Mirpur Area College: 10% waiver
- BUBT/DCC Graduates: 20% waiver
- Dhaka Commerce College (DCC): 25% waiver
- Principal Kazi Faruky College: 25% waiver

CREDIT TRANSFER POLICY
Source: https://www.bubt.edu.bd/Home/page_details/Credit_Transfer (Accessed Nov 25, 2025)
- BUBT supports credit transfer processes for students from previously attended institutions/universities
- Minimum CGPA Requirement: Transfer students must have at least 2.50 CGPA on a 4-point scale in all university-level courses (for both undergraduate and graduate programs)
- Grade Criteria: Only courses where the student earned a grade of 'B' or higher will be considered for credit transfer
- Documentation Required: Official transcripts, catalogs, and testimonials from all previously attended institutions/universities must be submitted with the admission application
- Course Equivalence: BUBT will determine the equivalence of courses for each transferred student
- Residency Requirement: At least 60% of the total credits required for a degree, including an internship/project of 3 to 4 credits, must be earned at BUBT
- The Career Guidance, Counseling & International Affairs (CGCIA) office also assists students with credit transfer processes for international transfers

CONTACT FOR CONFIRMATION
Admission Office – Bangladesh University of Business and Technology (BUBT)
Phone: 02-4803-6351, 02-4803-6352, 02-4803-6353
Email: info@bubt.edu.bd
Disclaimer: Fees are subject to change. Always confirm with BUBT before relying on these figures.
`;

async function addFeeInfo() {
  console.log('📝 Adding tuition fee information to knowledge base...\n');
  
  // Check if server is running
  try {
    await axios.get('http://localhost:5000/api/health');
  } catch (error) {
    console.error('❌ Error: Backend server is not running!');
    console.log('Please start the backend server first:');
    console.log('   cd backend && npm run dev');
    process.exit(1);
  }

  try {
    const response = await axios.post(API_URL, {
      text: FEE_INFO,
      source: 'BUBT-Tuition-Fees-Manual',
    });

    console.log('✅ Successfully added fee information!');
    console.log(`\n📊 Statistics:`);
    console.log(`   - Chunks created: ${response.data.chunks}`);
    console.log(`   - Vectors stored: ${response.data.vectors}`);
    console.log(`   - Source: ${response.data.source}`);
    console.log('\n💡 You can now ask the chatbot about tuition fees!');
    console.log('\n⚠️  Remember to update the FEE_INFO in this script with actual amounts from BUBT.');
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    process.exit(1);
  }
}

addFeeInfo();

