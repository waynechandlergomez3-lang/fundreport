const DEPARTMENTS = {
    MARKETING: 'Marketing',
    SALES: 'Sales',
    BRANCH: 'Branch',
    HR: 'HR',
    ACCOUNTING: 'Accounting',
    FINANCE: 'Finance',
    HEAD_OFFICE: 'Head Office'
};

const FUND_REQUEST_STATUS = {
    DRAFT: 'Draft',
    SUBMITTED: 'Submitted',
    HR_REVIEW: 'HR Review',
    ACCOUNTING_REVIEW: 'Accounting Review',
    FINANCE_REVIEW: 'Finance Review',
    CEO_REVIEW: 'CEO Review',
    APPROVED: 'Approved',
    REJECTED: 'Rejected'
};

const INCIDENT_CATEGORIES = {
    PEOPLE: 'People',
    FINANCE: 'Finance',
    SYSTEM: 'System',
    POLICY: 'Policy',
    OTHER: 'Other'
};

const INCIDENT_STATUS = {
    OPEN: 'Open',
    IN_REVIEW: 'In Review',
    ESCALATED: 'Escalated',
    CLOSED: 'Closed'
};

const INCIDENT_SEVERITY = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high'
};

module.exports = {
    DEPARTMENTS,
    FUND_REQUEST_STATUS,
    INCIDENT_CATEGORIES,
    INCIDENT_STATUS,
    INCIDENT_SEVERITY
};
