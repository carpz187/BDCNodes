const mongoose = require('mongoose');
const Contact = require('../models/Contact');

function handleError(error, res) {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: 'That email address is already in use.' });
  }
  throw error;
}

async function listContacts(_req, res, next) {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) { next(error); }
}

async function getContact(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid contact ID.' });
    }
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ message: 'Contact not found.' });
    res.json(contact);
  } catch (error) { next(error); }
}

async function createContact(req, res, next) {
  try {
    const contact = await Contact.create(req.body);
    res.status(201).json(contact);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError || error.code === 11000) return handleError(error, res);
    next(error);
  }
}

async function updateContact(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid contact ID.' });
    }
    const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!contact) return res.status(404).json({ message: 'Contact not found.' });
    res.json(contact);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError || error.code === 11000) return handleError(error, res);
    next(error);
  }
}

async function deleteContact(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid contact ID.' });
    }
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) return res.status(404).json({ message: 'Contact not found.' });
    res.json({ message: 'Contact deleted.', contact });
  } catch (error) { next(error); }
}

module.exports = { listContacts, getContact, createContact, updateContact, deleteContact };
