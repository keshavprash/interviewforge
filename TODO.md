# TODO

## Environment health (already running)
- [x] Detect backend listener on port 5000
- [x] Detect frontend listener on port 5174
- [x] Verify http://localhost:5000/api/health returns 200 and expected JSON
- [x] Verify http://localhost:5174 returns 200
- [x] Reuse existing processes; do not start duplicates

## QA cycle
- [ ] Backend: npm run lint --prefix server
- [ ] Backend: npm test --prefix server
- [ ] Backend: npm run test:smoke --prefix server
- [ ] Backend: npm run test:security --prefix server
- [ ] Frontend: npm run lint --prefix client
- [ ] Frontend: npm run build --prefix client
- [ ] Frontend: npm run test:e2e --prefix client
- [ ] If Playwright available: run browser automation smoke (cover key pages/flows)

## Browser automation / debugging loop
- [ ] If failures occur: root-cause analysis, code change, restart only affected service, and retest

## Reporting
- [ ] Provide: Files modified, Bugs fixed, Features completed, Tests executed/passed, Remaining blockers, Production readiness score, GitHub readiness score

