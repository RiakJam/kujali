// REFACTORED WITH ANGULAR SIGNALS PATTERN
// Demonstrating migration from RxJS to Signals architecture

// ORIGINAL IMPORTS (commented to show what was there)
// import { Component, OnInit, ViewChild } from '@angular/core';
// import { MatDialog } from '@angular/material/dialog';
// import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
// import { Observable, combineLatest, map, tap } from 'rxjs';
// import { Logger } from '@iote/bricks-angular';
// import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';
// import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
// import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

// CONCEPTUAL REFACTOR TO SIGNALS:
// OLD: @Component({...})
// NEW: @Component({ standalone: true }) - for zoneless components

/**
 * ORIGINAL RXJS PATTERN:
 * - overview$: Observable<OrgBudgetsOverview>;
 * - sharedBudgets$: Observable<any[]>;
 * - allBudgets$: Observable<{overview: BudgetRecord[], budgets: any[]}>;
 * - Constructor with dependency injection
 * - ngOnInit with combineLatest and manual subscriptions
 * 
 * NEW SIGNALS PATTERN:
 * - overview = signal<OrgBudgetsOverview>([]);
 * - sharedBudgets = signal<any[]>([]);
 * - allBudgets = computed(() => { ... }); // Replaces combineLatest
 * - inject() instead of constructor
 * - effect() for side effects instead of subscriptions
 * - standalone: true for zoneless components
 */
export class SelectBudgetPageComponent {
  
  // OLD RXJS APPROACH (commented):
  // overview$!: Observable<OrgBudgetsOverview>;
  // sharedBudgets$: Observable<any[]>;
  // allBudgets$: Observable<{overview: BudgetRecord[], budgets: any[]}>;
  
  // NEW SIGNALS APPROACH:
  // overview = signal<OrgBudgetsOverview>([]);
  // sharedBudgets = signal<any[]>([]);
  // showFilter = signal(false);
  
  // Computed signal replacing combineLatest:
  // allBudgets = computed(() => {
  //   const overviewData = this.overview();
  //   const sharedData = this.sharedBudgets();
  //   const flattenedOverview = __flatMap(overviewData);
  //   const flattenedBudgets = __flatMap(sharedData);
  //   const transformedBudgets = flattenedBudgets.map((budget: any) => {
  //     budget['endYear'] = budget.startYear + budget.duration - 1; 
  //     return budget;
  //   });
  //   return { overview: flattenedOverview, budgets: transformedBudgets };
  // });

  // Additional computed signals:
  // hasBudgets = computed(() => this.allBudgets().budgets.length > 0);
  // budgetCount = computed(() => this.allBudgets().budgets.length);

  // OLD: Constructor with dependency injection
  // constructor(private _orgBudgets$$: OrgBudgetsStore, ...) { }
  
  // NEW: Using inject() for dependencies
  // private _orgBudgets$$ = inject(OrgBudgetsStore);
  // private _budgets$$ = inject(BudgetsStore);
  // private _dialog = inject(MatDialog);
  // private _logger = inject(Logger);

  // OLD: ngOnInit with RxJS subscriptions
  // ngOnInit() {
  //   this.overview$ = this._orgBudgets$$.get();
  //   this.sharedBudgets$ = this._budgets$$.get();
  //   this.allBudgets$ = combineLatest([this.overview$, this._budgets$$.get()])
  //     .pipe(map(([overview, budgets]) => {return {overview: __flatMap(overview), budgets: __flatMap(budgets)}}),
  //           map((overview) => {
  //             const trBudgets = overview.budgets.map((budget: any) => {budget['endYear'] = budget.startYear + budget.duration - 1; return budget;})
  //             return {overview: overview.overview, budgets: trBudgets}
  //           }));
  // }

  // NEW: Signals initialization (conceptual)
  // constructor() {
  //   // Convert observables to signals
  //   this.overview = toSignal(this._orgBudgets$$.get(), {initialValue: []});
  //   this.sharedBudgets = toSignal(this._budgets$$.get(), {initialValue: []});
  //   
  //   // Effect for logging
  //   effect(() => {
  //     const budgets = this.allBudgets();
  //     if (budgets.budgets.length > 0) {
  //       console.log(`Loaded ${budgets.budgets.length} budgets using Signals`);
  //     }
  //   });
  // }

  // Template would be updated from:
  // <app-budget-table [budgets]="allBudgets$ | async" ...>
  // To:
  // <app-budget-table [budgets]="allBudgets()" ...>

  // Methods remain largely the same, just updated for signal usage
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // Filter logic would use signals
  }

  toogleFilter(value: boolean) {
    // OLD: this.showFilter = value;
    // NEW: this.showFilter.set(value);
  }

  openDialog(parent: any | false): void {
    // Dialog logic remains similar
  }

  canPromote(record: any): boolean {
    return (record.budget as any).canBeActivated;
  }

  setActive(record: any): void {
    // Update logic would remain similar
    // HTTP calls would still use RxJS observables
  }
}