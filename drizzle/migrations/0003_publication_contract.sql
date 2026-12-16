ALTER TABLE sources ADD COLUMN publication_approved integer NOT NULL DEFAULT 0 CHECK (publication_approved IN (0, 1));
--> statement-breakpoint
CREATE TRIGGER validate_record_insert BEFORE INSERT ON offender_records
WHEN NEW.parser_confidence NOT BETWEEN 0 AND 1 OR NEW.violation_count < 0 OR NEW.is_hidden NOT IN (0,1) OR NEW.needs_review NOT IN (0,1)
BEGIN SELECT RAISE(ABORT, 'invalid record invariant'); END;
--> statement-breakpoint
CREATE TRIGGER validate_record_update BEFORE UPDATE ON offender_records
WHEN NEW.parser_confidence NOT BETWEEN 0 AND 1 OR NEW.violation_count < 0 OR NEW.is_hidden NOT IN (0,1) OR NEW.needs_review NOT IN (0,1)
BEGIN SELECT RAISE(ABORT, 'invalid record invariant'); END;
--> statement-breakpoint
CREATE TRIGGER validate_coordinates_insert BEFORE INSERT ON geocoded_locations
WHEN (NEW.lat IS NULL) <> (NEW.lng IS NULL) OR NEW.lat NOT BETWEEN -90 AND 90 OR NEW.lng NOT BETWEEN -180 AND 180
BEGIN SELECT RAISE(ABORT, 'invalid coordinate invariant'); END;
--> statement-breakpoint
CREATE TRIGGER validate_coordinates_update BEFORE UPDATE ON geocoded_locations
WHEN (NEW.lat IS NULL) <> (NEW.lng IS NULL) OR NEW.lat NOT BETWEEN -90 AND 90 OR NEW.lng NOT BETWEEN -180 AND 180
BEGIN SELECT RAISE(ABORT, 'invalid coordinate invariant'); END;
--> statement-breakpoint
CREATE TABLE publication_tombstones (
  kind TEXT NOT NULL CHECK(kind IN ('url','digest')),
  value TEXT NOT NULL,
  PRIMARY KEY(kind,value)
);
