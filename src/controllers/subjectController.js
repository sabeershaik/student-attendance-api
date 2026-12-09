const Subject = require('../models/Subject');

exports.createSubject = async (req, res) => {
  try {
    const subject = await Subject.create(req.body);
    res.status(201).json(subject);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Subject code already exists' });
    }
    res.status(400).json({ error: err.message });
  }
};

exports.getSubjects = async (req, res) => {
  const subjects = await Subject.find().sort({ code: 1 });
  res.json(subjects);
};