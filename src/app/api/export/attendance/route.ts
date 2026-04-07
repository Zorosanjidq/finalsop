import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import * as XLSX from 'xlsx';

export async function POST(request: NextRequest) {
  try {
    const { userId, sessionClaims } = auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get role the same way as middleware
    let role = (sessionClaims?.metadata as { role?: string })?.role;
    
    if (!role && userId) {
      try {
        const { clerkClient } = await import('@clerk/nextjs/server');
        const user = await clerkClient.users.getUser(userId);
        role = user.publicMetadata.role as string;
      } catch (error) {
        console.log("Error getting user role:", error);
      }
    }

    // Get mapped teacher ID for teachers, otherwise use Clerk user ID
    let currentUserId = userId;
    if (role === "teacher") {
      const userTeacherMapping: Record<string, string> = {
        "user_3Bw6VhLLa9tP5iEBzDqCkAfD5dN": "teacher1", // Rajesh Sharma
        "user_3BwSZAVCwuuV9AGqSqkGTclCIvi": "teacher2", // Priya Natarajan
        "user_2GHI789RST": "teacher3", // David Joseph
        "user_2JKL012OPQ": "teacher4", // Anita Reddy
        "user_2MNO345LMN": "teacher5", // Vikram Patel
        "user_2PQR678STU": "teacher6", // Lakshmi Kumar
        "user_2VWX901VWX": "teacher7", // Ramesh Singh
      };
      const mappedId = userTeacherMapping[userId!] || null;
      currentUserId = mappedId || userId;
    }

    console.log("=== EXPORT API DEBUG ===");
    console.log("Role:", role);
    console.log("Original userId:", userId);
    console.log("Mapped currentUserId:", currentUserId);
    console.log("=== END EXPORT API DEBUG ===");

    // Only allow admin and teacher to export
    if (!role || (role !== 'admin' && role !== 'teacher')) {
      return NextResponse.json({ error: 'Forbidden - Only admins and teachers can export attendance' }, { status: 403 });
    }

    const body = await request.json();
    const { startDate, endDate, classId } = body;

    console.log('=== EXPORT REQUEST DEBUG ===');
    console.log('Request body:', body);
    console.log('Start date:', startDate);
    console.log('End date:', endDate);
    console.log('Class ID:', classId);

    // Validate required fields
    if (!startDate || !endDate) {
      console.log('Missing required dates');
      return NextResponse.json({ error: 'Start date and end date are required' }, { status: 400 });
    }

    // Build date range
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999); // Include entire end date

    console.log('Parsed date range:', { start, end });

    // Build where clause
    const whereClause: any = {
      date: {
        gte: start,
        lte: end,
      },
    };

    // Add class filter if specified
    if (classId && classId !== 'all') {
      whereClause.lesson = {
        classId: parseInt(classId),
      };
      console.log('Added class filter:', classId);
    }

    // Add role-based filtering for teachers
    if (role === 'teacher') {
      whereClause.lesson = {
        ...whereClause.lesson,
        teacherId: currentUserId,
      };
      console.log('Added teacher filter:', currentUserId);
    }

    console.log('Final where clause:', JSON.stringify(whereClause, null, 2));

    // First, check if there are any attendance records at all
    const totalRecords = await prisma.attendance.count();
    console.log('Total attendance records in database:', totalRecords);

    // Fetch attendance data
    const attendanceRecords = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        student: {
          select: {
            id: true,
            name: true,
            surname: true,
            email: true,
            classId: true,
            class: {
              select: {
                name: true,
              },
            },
          },
        },
        lesson: {
          select: {
            id: true,
            name: true,
            subject: {
              select: {
                name: true,
              },
            },
            class: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: [
        { lesson: { class: { name: 'asc' } } },
        { date: 'asc' },
        { student: { name: 'asc' } },
      ],
    });

    console.log('Found attendance records:', attendanceRecords.length);

    if (attendanceRecords.length === 0) {
      return NextResponse.json({ error: 'No attendance records found for the specified criteria' }, { status: 404 });
    }

    // Group data by class and create attendance matrix
    const groupedByClass = attendanceRecords.reduce((acc, record) => {
      const className = record.lesson?.class?.name || 'Unknown Class';
      if (!acc[className]) {
        acc[className] = {
          records: [],
          students: new Map(),
          dates: new Set(),
        };
      }
      acc[className].records.push(record);
      
      // Collect unique students and dates for this class
      const studentKey = record.student?.id;
      if (studentKey) {
        acc[className].students.set(studentKey, {
          id: studentKey,
          name: record.student?.name || 'N/A',
          surname: record.student?.surname || '',
          email: record.student?.email || 'N/A',
        });
      }
      
      // Collect unique dates for this class
      if (record.date) {
        const dateStr = record.date.toISOString().split('T')[0];
        acc[className].dates.add(dateStr);
      }
      
      return acc;
    }, {} as Record<string, { records: typeof attendanceRecords, students: Map<string, any>, dates: Set<string> }>);

    // Create workbook with multiple sheets (one per class)
    const workbook = XLSX.utils.book_new();

    // Add professional summary sheet
    const summaryData = [
      ['STUDENT ATTENDANCE MANAGEMENT SYSTEM'],
      ['COMPREHENSIVE ATTENDANCE REPORT'],
      [],
      ['REPORT DETAILS'],
      ['Generated On:', new Date().toLocaleString()],
      ['Academic Period:', `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`],
      ['Exported By:', role?.toUpperCase() || 'SYSTEM'],
      ['Report Type:', 'COMPREHENSIVE ATTENDANCE ANALYSIS'],
      [],
      ['OVERALL STATISTICS'],
      ['Total Attendance Records:', attendanceRecords.length.toString()],
      ['Total Classes:', Object.keys(groupedByClass).length.toString()],
      ['Total Unique Students:', 
        Array.from(Object.values(groupedByClass)).reduce((total, classData) => 
          total + classData.students.size, 0).toString()],
      [],
      ['CLASS PERFORMANCE SUMMARY'],
      ['Class Name', 'Enrolled Students', 'Total Records', 'Present Days', 'Absent Days', 'Attendance Rate', 'Performance Rating'],
    ];

    // Calculate class-wise statistics with performance rating
    Object.entries(groupedByClass).forEach(([className, classData]) => {
      const records = classData.records;
      const present = records.filter((r: any) => r.present).length;
      const absent = records.length - present;
      const rate = ((present / records.length) * 100).toFixed(1);
      
      // Determine performance rating
      let rating = 'PERFECT'; // Changed default from 'EXCELLENT'
      if (parseFloat(rate) >= 95) rating = 'PERFECT';
      else if (parseFloat(rate) >= 85) rating = 'GOOD';
      else if (parseFloat(rate) >= 75) rating = 'FAIR';
      
      summaryData.push([
        className, 
        classData.students.size.toString(), 
        records.length.toString(), 
        present.toString(), 
        absent.toString(), 
        `${rate}%`,
        rating
      ]);
    });

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

    // Add detailed sheets for each class with attendance matrix
    Object.entries(groupedByClass).forEach(([className, classData]) => {
      console.log(`Creating sheet for class: ${className}`);
      console.log(`Students: ${classData.students.size}, Dates: ${classData.dates.size}, Records: ${classData.records.length}`);
      
      // Sanitize sheet name (Excel has restrictions)
      const sheetName = className.replace(/[\\/:*?"<>|]/g, '_').substring(0, 31);
      console.log(`Sheet name: ${sheetName}`);
      
      // Convert dates Set to sorted array
      const sortedDates = Array.from(classData.dates).sort();
      
      // Create attendance matrix header with professional formatting
      const matrixData = [
        [`ATTENDANCE REGISTER - ${className.toUpperCase()}`],
        ['Academic Period:', `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`],
        ['Total Enrolled Students:', classData.students.size.toString()],
        ['Total School Days:', sortedDates.length.toString()],
        ['Generated:', new Date().toLocaleString()],
        [],
        // Professional header with merged cells effect
        ['STUDENT INFORMATION', '', '', ...Array(sortedDates.length).fill('DAILY ATTENDANCE'), '', '', 'SUMMARY STATISTICS'],
        ['Student ID', 'Student Name', 'Student Email', ...sortedDates.map(date => {
          const d = new Date(date);
          return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
        }), 'Present Days', 'Absent Days', 'Attendance %', 'Status'],
      ];

      // Create attendance lookup map: studentId -> date -> present/absent
      const attendanceMap = new Map<string, Map<string, boolean>>();
      classData.records.forEach((record: any) => {
        const studentId = record.student?.id;
        const dateStr = record.date.toISOString().split('T')[0];
        if (studentId && dateStr) {
          if (!attendanceMap.has(studentId)) {
            attendanceMap.set(studentId, new Map());
          }
          attendanceMap.get(studentId)!.set(dateStr, record.present);
        }
      });

      // Add each student's attendance row with professional formatting
      Array.from(classData.students.values())
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach((student, index) => {
          const studentAttendance = attendanceMap.get(student.id) || new Map();
          
          // Calculate attendance for this student
          let presentCount = 0;
          let absentCount = 0;
          let noRecordCount = 0;
          
          const attendanceRow = sortedDates.map(date => {
            const isPresent = studentAttendance.get(date);
            if (isPresent === true) {
              presentCount++;
              return 'P'; // Present
            } else if (isPresent === false) {
              absentCount++;
              return 'A'; // Absent
            } else {
              noRecordCount++;
              return '-'; // No Record
            }
          });

          const totalDays = sortedDates.length;
          const attendanceRate = totalDays > 0 ? ((presentCount / totalDays) * 100).toFixed(1) : '0.0';
          
          // Determine attendance status
          let status = 'PERFECT'; // Changed default from 'EXCELLENT'
          if (attendanceRate >= '95.0') status = 'PERFECT';
          else if (attendanceRate >= '85.0') status = 'GOOD';
          else if (attendanceRate >= '75.0') status = 'FAIR';
          else if (attendanceRate >= '60.0') status = 'POOR';

          matrixData.push([
            `STU${(index + 1).toString().padStart(4, '0')}`, // Professional Student ID
            `${student.name} ${student.surname}`,
            student.email,
            ...attendanceRow,
            presentCount.toString(),
            absentCount.toString(),
            `${attendanceRate}%`,
            status
          ]);
        });

      // Add comprehensive class summary statistics
      const classPresent = classData.records.filter((r: any) => r.present).length;
      const classAbsent = classData.records.length - classPresent;
      const classRate = classData.records.length > 0 ? ((classPresent / classData.records.length) * 100).toFixed(1) : '0.0';
      
      // Calculate additional statistics
      const totalPossibleAttendance = classData.students.size * sortedDates.length;
      const averageAttendancePerStudent = classData.students.size > 0 ? (classPresent / classData.students.size).toFixed(1) : '0.0';
      const averageAttendanceRate = classData.students.size > 0 ? 
        (Array.from(classData.students.values()).reduce((sum, student) => {
          const studentAttendance = attendanceMap.get(student.id) || new Map();
          const studentPresent = Array.from(studentAttendance.values()).filter(p => p === true).length;
          const studentRate = sortedDates.length > 0 ? (studentPresent / sortedDates.length) * 100 : 0;
          return sum + studentRate;
        }, 0) / classData.students.size).toFixed(1) : '0.0';
      
      matrixData.push([]);
      matrixData.push(['CLASS ATTENDANCE SUMMARY', '', ...Array(sortedDates.length).fill(''), '', '', '']);
      matrixData.push(['Total Students:', classData.students.size.toString(), '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      matrixData.push(['Total School Days:', sortedDates.length.toString(), '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      matrixData.push(['Total Possible Attendance:', totalPossibleAttendance.toString(), '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      matrixData.push(['Total Present Records:', classPresent.toString(), '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      matrixData.push(['Total Absent Records:', classAbsent.toString(), '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      matrixData.push(['Overall Attendance Rate:', `${classRate}%`, '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      matrixData.push(['Average Days Present/Student:', averageAttendancePerStudent, '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      matrixData.push(['Average Attendance Rate/Student:', `${averageAttendanceRate}%`, '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      
      // Add performance distribution
      const perfectStudents = Array.from(classData.students.values()).filter(student => {
        const studentAttendance = attendanceMap.get(student.id) || new Map();
        const studentPresent = Array.from(studentAttendance.values()).filter(p => p === true).length;
        const studentRate = sortedDates.length > 0 ? (studentPresent / sortedDates.length) * 100 : 0;
        return studentRate >= 95;
      }).length;
      
      const goodStudents = Array.from(classData.students.values()).filter(student => {
        const studentAttendance = attendanceMap.get(student.id) || new Map();
        const studentPresent = Array.from(studentAttendance.values()).filter(p => p === true).length;
        const studentRate = sortedDates.length > 0 ? (studentPresent / sortedDates.length) * 100 : 0;
        return studentRate >= 85 && studentRate < 95;
      }).length;
      
      const fairStudents = Array.from(classData.students.values()).filter(student => {
        const studentAttendance = attendanceMap.get(student.id) || new Map();
        const studentPresent = Array.from(studentAttendance.values()).filter(p => p === true).length;
        const studentRate = sortedDates.length > 0 ? (studentPresent / sortedDates.length) * 100 : 0;
        return studentRate >= 75 && studentRate < 85;
      }).length;
      
      const poorStudents = Array.from(classData.students.values()).filter(student => {
        const studentAttendance = attendanceMap.get(student.id) || new Map();
        const studentPresent = Array.from(studentAttendance.values()).filter(p => p === true).length;
        const studentRate = sortedDates.length > 0 ? (studentPresent / sortedDates.length) * 100 : 0;
        return studentRate < 75;
      }).length;
      
      matrixData.push([]);
      matrixData.push(['PERFORMANCE DISTRIBUTION', '', ...Array(sortedDates.length).fill(''), '', '', '']);
      matrixData.push(['Perfect (≥95%):', perfectStudents.toString(), '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      matrixData.push(['Good (85-94%):', goodStudents.toString(), '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      matrixData.push(['Fair (75-84%):', fairStudents.toString(), '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      matrixData.push(['Poor (<75%):', poorStudents.toString(), '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);
      
      // Add legend
      matrixData.push(['LEGEND:', '', ...Array(sortedDates.length).fill(''), '', '', '']);
      matrixData.push(['P = Present', 'A = Absent', '- = No Record', ...Array(sortedDates.length - 3).fill(''), '', '', '']);
      matrixData.push(['Status: Perfect≥95%, Good≥85%, Fair≥75%, Poor<75%', '', ...Array(sortedDates.length - 1).fill(''), '', '', '']);

      const sheet = XLSX.utils.aoa_to_sheet(matrixData);
      XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
    });

    // Generate Excel file buffer
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });

    // Create filename with date range
    const filename = `attendance_report_${start.toLocaleDateString().replace(/\//g, '-')}_to_${end.toLocaleDateString().replace(/\//g, '-')}.xlsx`;

    // Return the Excel file
    return new NextResponse(excelBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error('Attendance export error:', error);
    return NextResponse.json(
      { error: 'Failed to export attendance data' },
      { status: 500 }
    );
  }
}
