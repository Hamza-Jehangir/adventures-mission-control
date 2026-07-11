# Google Form to Supabase Applications

Use this when the official applicant intake remains a Google Form.

## Requirements

- Supabase project URL
- Supabase anon key
- Google Form linked to a Google Sheet
- Form fields for at least name and email

## Setup

1. Open the Google Form response spreadsheet.
2. Go to Extensions > Apps Script.
3. Paste `supabase/google-form-apps-script.js`.
4. Replace:
   - `YOUR_PROJECT_REF` with the Supabase project ref.
   - `YOUR_SUPABASE_ANON_KEY` with the Supabase anon key.
5. Adjust `FIELD_MAP` labels to match the exact Google Form question titles.
6. In Apps Script, open Triggers.
7. Add a trigger:
   - Function: `onFormSubmit`
   - Event source: From spreadsheet
   - Event type: On form submit
8. Submit one test response.
9. Open Mission Control > Admin > Applicants and refresh.

## Notes

- The script inserts into `public.applications`.
- New applications are always inserted as `pending`.
- Admin approval/rejection happens inside Mission Control.
- The full Google Form response is saved in the `payload` JSON column.
