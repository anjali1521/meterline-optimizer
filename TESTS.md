# Meterline – Testing Log

## 1. Workload Input and Persistence
-------------------------------------------------------------------------------------------------------
| Test ID |               Test Case            |          Expected Result                    | Status |
|---------|------------------------------------|---------------------------------------------|--------|
| TC-01   |   Initial workload display         | One workload form appears by default.       | Passed |
| TC-02   |          Add workload              |    A new workload form is added.            | Passed |
| TC-03   |        Remove workload             | The selected workload is removed.           | Passed |
| TC-04   | Independent workload editing       |Editing one workload does not affect another.| Passed |
| TC-05   |         Browser refresh            | Previously entered workloads are restored.  | Passed |
-------------------------------------------------------------------------------------------------------
## 2. Notes

- Testing is currently performed in the local development environment.
- Workload data is persisted using browser localStorage.
- Further test cases will be added as new features are implemented.