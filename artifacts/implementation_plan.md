# Project Cleanup and Development Plan

This plan outlines the steps to organize the project according to the provided criteria and the user's specific request for cleanup.

## User Review Required

> [!IMPORTANT]
> I will be deleting several test files and scripts. Please confirm if any of these are still needed.
> The "last four" test files are identified as:
> 1. `invoice-catering.jpg`
> 2. `invoice-subscription.pdf`
> 3. `invoice-hardware.jpg`
> 4. `invoice-freelance.pdf`

## Proposed Changes

### 1. Project Organization & Cleanup

#### [NEW] `test-samples/` (in `invoice-processing-api`)
This folder will store the 4 most recent sample invoices for testing.

#### [NEW] `artifacts/` (in project root)
This folder will store AI-generated artifacts, planning docs, and developmental scripts, as required by the deliverables.

#### [DELETE] Unnecessary Files
- `invoice-processing-api/test-invoice-full.jpg`
- `invoice-processing-api/test-invoice-full.pdf`
- `invoice-processing-api/valid-invoice.jpg`
- `invoice-processing-api/test-invoice.jpg`
- `invoice-processing-api/generate_more_tests.py`
- `invoice-processing-api/generate_test_files.py`
- `test-ui-invoice.pdf` (in root)

#### [MOVE]
- Move contents of `invoice-processing-api/scratch/` to `artifacts/development-scripts/`.
- Move the 4 identified invoices to `invoice-processing-api/test-samples/`.

### 2. Development Plan (Roadmap)

Following the criteria in the image:

#### Phase 1: Foundation & README
- Update the main `README.md` with the professional template provided earlier.
- Ensure `artifacts/` folder contains current implementation plans and specs.

#### Phase 2: Core Functionality (Backend)
- Refine invoice processing logic (PDF/Image parsing).
- Implement real-time status updates (WebSockets/Polling).
- Ensure retry mechanism is robust.

#### Phase 3: AI Assistant (Backend)
- Implement LLM integration for invoice queries.
- Add "Active AI" capabilities (function calling for retries/status changes).

#### Phase 4: UI & UX (Frontend)
- Implement real-time dashboard for invoice list.
- Add AI Assistant chat panel.
- Ensure high-quality, "premium" design as per guidelines.

## Verification Plan

### Manual Verification
- Verify that `test-samples` contains the 4 files.
- Verify that the API and UI still run after cleanup.
- Verify that the `README.md` is updated.
