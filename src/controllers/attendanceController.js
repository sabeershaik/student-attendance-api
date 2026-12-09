const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');

function normalizeDate(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

exports.markAttendance = async (req, res) => {
  try {
    const normalizedDate = normalizeDate(req.body.date || new Date().toISOString().slice(0, 10));
    if (!normalizedDate) return res.status(400).json({ error: 'Invalid date format (use YYYY-MM-DD)' });

    const record = await Attendance.create({
      student: req.body.student,
      subject: req.body.subject,
      date: normalizedDate,
      status: req.body.status
    });

    res.status(201).json(record);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Duplicate attendance entry for this student, subject, and date' });
    }
    res.status(400).json({ error: err.message });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    const filter = {};
    if (req.query.studentId) filter.student = req.query.studentId;
    if (req.query.subjectId) filter.subject = req.query.subjectId;
    if (req.query.date) {
      const d = normalizeDate(req.query.date);
      if (!d) return res.status(400).json({ error: 'Invalid date format' });
      filter.date = d;
    }

    const records = await Attendance.find(filter)
      .populate('student', 'rollNumber name department')
      .populate('subject', 'code name')
      .sort({ date: -1 });

    res.json(records);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getStudentPercentage = async (req, res) => {
  try {
    const studentObjectId = new mongoose.Types.ObjectId(req.params.studentId);

    const summary = await Attendance.aggregate([
      { $match: { student: studentObjectId } },
      {
        $group: {
          _id: '$subject',
          totalClasses: { $sum: 1 },
          presentClasses: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } }
        }
      },
      {
        $lookup: {
          from: 'subjects',
          localField: '_id',
          foreignField: '_id',
          as: 'subject'
        }
      },
      { $unwind: '$subject' },
      {
        $project: {
          _id: 0,
          subjectCode: '$subject.code',
          subjectName: '$subject.name',
          totalClasses: 1,
          presentClasses: 1,
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$presentClasses', '$totalClasses'] }, 100] }, 2]
          }
        }
      }
    ]);

    res.json(summary);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getDefaulters = async (req, res) => {
  try {
    const defaulters = await Attendance.aggregate([
      {
        $group: {
          _id: '$student',
          totalClasses: { $sum: 1 },
          presentClasses: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } }
        }
      },
      {
        $project: {
          totalClasses: 1,
          presentClasses: 1,
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$presentClasses', '$totalClasses'] }, 100] }, 2]
          }
        }
      },
      { $match: { percentage: { $lt: 75 } } },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'student'
        }
      },
      { $unwind: '$student' },
      {
        $project: {
          _id: 0,
          studentId: '$_id',
          rollNumber: '$student.rollNumber',
          name: '$student.name',
          department: '$student.department',
          totalClasses: 1,
          presentClasses: 1,
          percentage: 1
        }
      }
    ]);

    res.json(defaulters);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};