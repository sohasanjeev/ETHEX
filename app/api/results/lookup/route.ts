import { NextRequest, NextResponse } from 'next/server';
import { lookupStudentByMobile, getStudentByRollNumber } from '@/lib/services/scholarshipResultsService';
import { lookupShikrapurByMobile, getShikrapurByRollNumber } from '@/lib/services/shikrapurResultsService';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mobile, rollNumber } = body;

    if (rollNumber) {
      const shikrapurStudent = getShikrapurByRollNumber(rollNumber);
      if (shikrapurStudent) {
        return NextResponse.json({
          success: true,
          centre: 'SHIKRAPUR',
          count: 1,
          students: [shikrapurStudent],
        });
      }

      const student = getStudentByRollNumber(rollNumber);
      if (!student) {
        return NextResponse.json(
          { success: false, message: 'No examination record found for this roll number.' },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, centre: 'PCMC', count: 1, students: [student] });
    }

    if (!mobile) {
      return NextResponse.json(
        { success: false, message: 'Please provide a 10-digit registered mobile number.' },
        { status: 400 }
      );
    }

    const shikrapurStudents = lookupShikrapurByMobile(mobile);
    if (shikrapurStudents && shikrapurStudents.length > 0) {
      return NextResponse.json({
        success: true,
        centre: 'SHIKRAPUR',
        count: shikrapurStudents.length,
        students: shikrapurStudents,
      });
    }

    const students = lookupStudentByMobile(mobile);

    if (!students || students.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'No examination record found for this mobile number. Please check the 10-digit registered contact number or contact EURO Campus Helpdesk at 9112223354.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      centre: 'PCMC',
      count: students.length,
      students: students,
    });
  } catch (error) {
    console.error('Results lookup error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error while retrieving results.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mobile = searchParams.get('mobile') || searchParams.get('query') || '';
  const roll = searchParams.get('roll') || searchParams.get('rollNumber') || '';

  if (roll) {
    const shikrapurStudent = getShikrapurByRollNumber(roll);
    if (shikrapurStudent) {
      return NextResponse.json({
        success: true,
        centre: 'SHIKRAPUR',
        count: 1,
        students: [shikrapurStudent],
        result: shikrapurStudent,
      });
    }

    const student = getStudentByRollNumber(roll);
    if (!student) {
      return NextResponse.json({ success: false, message: 'No result found for this roll number.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, centre: 'PCMC', count: 1, students: [student], result: student });
  }

  if (!mobile) {
    return NextResponse.json({ success: false, message: 'Mobile number is required' }, { status: 400 });
  }

  const shikrapurStudents = lookupShikrapurByMobile(mobile);
  if (shikrapurStudents && shikrapurStudents.length > 0) {
    return NextResponse.json({
      success: true,
      centre: 'SHIKRAPUR',
      count: shikrapurStudents.length,
      students: shikrapurStudents,
      result: shikrapurStudents[0],
    });
  }

  const students = lookupStudentByMobile(mobile);
  if (!students || students.length === 0) {
    return NextResponse.json({ success: false, message: 'No result found for this mobile number.' }, { status: 404 });
  }

  return NextResponse.json({ success: true, centre: 'PCMC', count: students.length, students, result: students[0] });
}
