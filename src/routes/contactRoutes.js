const express = require('express');
const {
  listContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
} = require('../controllers/contactController');

const router = express.Router();

router.route('/').get(listContacts).post(createContact);
router.route('/:id').get(getContact).put(updateContact).patch(updateContact).delete(deleteContact);

module.exports = router;
