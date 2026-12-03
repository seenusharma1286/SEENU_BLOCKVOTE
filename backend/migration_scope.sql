-- BLOCKVOTE — Scope-based eligibility migration
ALTER TABLE elections ADD COLUMN IF NOT EXISTS scope_type VARCHAR(20) DEFAULT 'COLLEGE';
ALTER TABLE elections ADD COLUMN IF NOT EXISTS scope_value VARCHAR(50);

ALTER TABLE voters ADD COLUMN IF NOT EXISTS department VARCHAR(50);
ALTER TABLE voters ADD COLUMN IF NOT EXISTS year VARCHAR(20);
ALTER TABLE voters ADD COLUMN IF NOT EXISTS class_name VARCHAR(50);
ALTER TABLE voters ADD COLUMN IF NOT EXISTS college_id VARCHAR(50);

ALTER TABLE elections DROP CONSTRAINT IF EXISTS chk_scope_type;
ALTER TABLE elections ADD CONSTRAINT chk_scope_type
  CHECK (scope_type IN ('COLLEGE', 'DEPARTMENT', 'YEAR', 'CLASS'));

CREATE INDEX IF NOT EXISTS idx_elections_scope ON elections(scope_type, scope_value);
CREATE INDEX IF NOT EXISTS idx_voters_dept_year ON voters(department, year);