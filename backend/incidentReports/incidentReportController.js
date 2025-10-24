const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

function read(name) {
  const p = path.join(dataDir, name + '.json');
  if (!fs.existsSync(p)) return [];
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function write(name, data) {
  const p = path.join(dataDir, name + '.json');
  fs.writeFileSync(p, JSON.stringify(data, null, 2));
}

function createIncident(req, res) {
  const { department, category, description, severity } = req.body;
  if (!department || !category || !description) return res.status(400).json({ error: 'department, category and description are required' });

  const store = read('incidents');
  const id = uuidv4();

  // Determine responsible party based on incident category
  let assignedTo = null;
  let reviewType = '';
  const cat = (category || '').toLowerCase();
  
  if (cat.includes('people') || cat.includes('person') || cat.includes('accident') || 
      cat.includes('injury') || cat.includes('policy') || cat.includes('hr')) {
    assignedTo = 'HR';
    reviewType = 'People-related';
  } else if (cat.includes('finance') || cat.includes('payment') || cat.includes('fraud') || 
             cat.includes('accounting') || cat.includes('budget')) {
    assignedTo = 'Accounting';
    reviewType = 'Finance-related';
  }

  const incident = {
    id,
    department,
    category,
    description,
    severity: severity || 'low',
    status: assignedTo ? 'In Review' : 'Open',
    reviewType,
    assignedTo,
    history: [{ 
      step: 'Submitted', 
      by: department, 
      details: `${reviewType} incident assigned to ${assignedTo}`,
      at: new Date().toISOString() 
    }]
  };

  // Auto-escalate severe incidents to GM
  if ((severity || '').toLowerCase() === 'high') {
    incident.history.push({ 
      step: 'Auto-escalated', 
      by: 'System', 
      details: 'Severe incident escalated to GM for immediate attention',
      at: new Date().toISOString() 
    });
    incident.status = 'Escalated to GM';
    incident.previousHandler = incident.assignedTo; // Store original handler
    incident.assignedTo = 'GM';
  }
  store.push(incident);
  write('incidents', store);
  res.status(201).json(incident);
}

function getAll(req, res) {
  const store = read('incidents');
  res.json(store);
}

function updateIncident(req, res) {
  const { id } = req.params;
  const { action, by, note, resolution } = req.body; // action: review, escalate, resolve
  const store = read('incidents');
  const it = store.find(x => x.id === id);
  if (!it) return res.status(404).json({ error: 'not found' });

  // Validate the updater is the current assignee
  if (by !== it.assignedTo) {
    return res.status(400).json({ error: `This incident is assigned to ${it.assignedTo}` });
  }

  const now = new Date().toISOString();
  
  switch(action) {
    case 'review':
      it.history.push({ 
        step: 'In Review', 
        by, 
        details: note,
        at: now 
      });
      it.status = 'In Review';
      break;

    case 'escalate':
      if (by === 'GM') {
        return res.status(400).json({ error: 'GM cannot escalate further' });
      }
      it.previousHandler = it.assignedTo;
      it.assignedTo = 'GM';
      it.history.push({ 
        step: 'Escalated', 
        by,
        details: `Escalated to GM: ${note}`,
        at: now 
      });
      it.status = 'Escalated to GM';
      break;

    case 'resolve':
      if (!resolution) {
        return res.status(400).json({ error: 'Resolution details required' });
      }
      it.history.push({ 
        step: 'Resolved', 
        by,
        details: resolution,
        at: now 
      });
      it.status = 'Closed';
      it.resolution = resolution;
      break;

    default:
      return res.status(400).json({ error: 'Invalid action. Use review, escalate, or resolve' });
  }
  write('incidents', store);
  res.json(it);
}

module.exports = { createIncident, getAll, updateIncident };