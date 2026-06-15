const express = require('express');
const router = express.Router();
const Ticket = require('../models/Ticket');
const auth = require('../middleware/auth');

// GET all tickets for a company or user
router.get('/', auth, async (req, res) => {
  try {
    const tickets = await Ticket.find({
      $or: [
        { userId: req.user.id },
        { productId: { $in: await require('../models/Product').find({ company: req.user.id }).then(ps => ps.map(p => p._id)) } },
      ],
    }).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create ticket
router.post('/', auth, async (req, res) => {
  try {
    const { productId, productName, subject, issue } = req.body;
    if (!productId || !productName || !subject || !issue) {
      return res.status(400).json({ message: 'All ticket fields are required.' });
    }

    const ticket = new Ticket({
      productId,
      productName,
      userId: req.user.id,
      userName: req.user.name || 'Customer',
      subject,
      issue,
    });

    await ticket.save();
    res.status(201).json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH update ticket status
router.patch('/:id', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    ticket.status = req.body.status || ticket.status;
    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
