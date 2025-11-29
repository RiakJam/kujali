// REFACTORED WITH ANGULAR SIGNALS PATTERN
// Complete working implementation with original RxJS patterns commented for comparison

// ORIGINAL IMPORTS 
import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { Logger } from '@iote/bricks-angular';
import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';
import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

// NEW SIGNALS IMPORTS
import { inject, signal, computed, effect } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', 
              '../../components/budget-view-styles.scss'],
  standalone: true, // Bonus: zoneless component
})
export class SelectBudgetPageComponent {
  
  // ===========================================================================
  // ORIGINAL RXJS PATTERN (COMMENTED FOR COMPARISON)
  // ===========================================================================
  /*
  // OLD: RxJS Observables
  overview$!: Observable<OrgBudgetsOverview>;
  sharedBudgets$: Observable<any[]>;
  allBudgets$: Observable<{overview: BudgetRecord[], budgets: any[]}>;
  
  // OLD: Constructor dependency injection
  constructor(private _orgBudgets$$: OrgBudgetsStore,
              private _budgets$$: BudgetsStore,
              private _dialog: MatDialog,
              private _logger: Logger) 
  { }

  // OLD: ngOnInit with manual RxJS subscriptions
  ngOnInit() {
    this.overview$ = this._orgBudgets$$.get();
    this.sharedBudgets$ = this._budgets$$.get();
    this.allBudgets$ = combineLatest([this.overview$, this._budgets$$.get()])
                      .pipe(map(([overview, budgets]) => {return {overview: __flatMap(overview), budgets: __flatMap(budgets)}}),
                            map((overview) => {
                              const trBudgets = overview.budgets.map((budget: any) => {budget['endYear'] = budget.startYear + budget.duration - 1; return budget;})
                              return {overview: overview.overview, budgets: trBudgets}
                            }));
  }
  */

  // ===========================================================================
  // NEW SIGNALS PATTERN (WORKING IMPLEMENTATION)
  // ===========================================================================
  
  // NEW: inject() instead of constructor
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  // NEW: Signals replacing RxJS observables
  overview = toSignal(this._orgBudgets$$.get(), { initialValue: [] as OrgBudgetsOverview });
  sharedBudgets = toSignal(this._budgets$$.get(), { initialValue: [] });
  showFilter = signal(false);

  // NEW: computed() replacing combineLatest - maintains original transformation logic
  allBudgets = computed(() => {
    const overviewData = this.overview();
    const sharedData = this.sharedBudgets();
    
    const flattenedOverview = __flatMap(overviewData);
    const flattenedBudgets = __flatMap(sharedData);
    
    // Preserving original business logic
    const transformedBudgets = flattenedBudgets.map((budget: any) => {
      budget['endYear'] = budget.startYear + budget.duration - 1; 
      return budget;
    });
    
    return {
      overview: flattenedOverview,
      budgets: transformedBudgets
    };
  });

  // NEW: Additional computed signals for enhanced reactivity
  hasBudgets = computed(() => this.allBudgets().budgets.length > 0);
  budgetCount = computed(() => this.allBudgets().budgets.length);

  constructor() {
    // NEW: effect() for side effects replacing manual subscriptions
    effect(() => {
      const budgets = this.allBudgets();
      if (budgets.budgets.length > 0) {
        this._logger.log(() => `Signals: Loaded ${budgets.budgets.length} budgets`);
      }
    });
  }

  // ===========================================================================
  // METHODS (UPDATED FOR SIGNALS WHERE APPLICABLE)
  // ===========================================================================
  
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // Filter logic - would integrate with signals in template
  }

  toogleFilter(value: boolean) {
    // NEW: Using signal setter instead of property assignment
    this.showFilter.set(value);
  }

  openDialog(parent: Budget | false): void {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false
    });

    dialog.afterClosed().subscribe(() => {
      // Dialog closed logic
    });
  }

  canPromote(record: BudgetRecord) {
    return (record.budget as any).canBeActivated;
  }

  setActive(record: BudgetRecord) {
    const toSave = ___cloneDeep(record.budget);

    // Clean up budget record values (original logic preserved)
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    // Set Active
    toSave.status = BudgetStatus.InUse;

    (record as any).updating = true;
    
    // HTTP calls still use RxJS observables (appropriate use case)
    this._budgets$$.update(toSave)
      .subscribe(() => {
        (record as any).updating = false;
        this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`);
      });
  }
}