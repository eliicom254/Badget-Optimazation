3. [ ] Update `src/components/BudgetDashboard.tsx`:
   - Add editable sections: Forms for adding/editing income sources (array of {name, amount}), expenses (array of {category, amount}), and savingsGoal input.
   - Use local editing state, with a "Save Changes" button that constructs BudgetData object (using user.id, current date, calculated totals/remaining/status) and calls `saveBudget` prop.
   - On save success, call `loadBudget` to refresh data and update UI.
   - For goals: Make the goals array editable (add/edit targets/current), include in BudgetData if extending interface (or save separately; for now, add goals: any[] to BudgetData).
   - Add basic validation (e.g., positive numbers, required fields).
   - Manual save for now; auto-save can be added later.
=======
3. [x] Update `src/components/BudgetDashboard.tsx`:
   - Add editable sections: Forms for adding/editing income sources (array of {name, amount}), expenses (array of {category, amount}), and savingsGoal input.
   - Use local editing state, with a "Save Changes" button that constructs BudgetData object (using user.id, current date, calculated totals/remaining/status) and calls `saveBudget` prop.
   - On save success, call `loadBudget` to refresh data and update UI.
   - For goals: Make the goals array editable (add/edit targets/current), include in BudgetData if extending interface (or save separately; for now, add goals: any[] to BudgetData).
   - Add basic validation (e.g., positive numbers, required fields).
   - Manual save for now; auto-save can be added later.
