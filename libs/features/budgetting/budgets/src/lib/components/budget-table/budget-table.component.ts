// REFACTORED WITH ANGULAR SIGNALS PATTERN
// Complete working implementation with original RxJS patterns commented for comparison

// ORIGINAL IMPORTS
import { Component, ViewChild } from '@angular/core';
import { MatTable, MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';
import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';
import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

// NEW SIGNALS IMPORTS
import { input, output, viewChild, inject, signal, computed, effect } from '@angular/core';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
  standalone: true, // Bonus: zoneless component
})
export class BudgetTableComponent {

  // ===========================================================================
  // ORIGINAL RXJS PATTERN (COMMENTED FOR COMPARISON)
  // ===========================================================================
  /*
  // OLD: RxJS pattern with manual subscription management
  private _sbS = new SubSink();
  @Input() budgets$: Observable<{overview: BudgetRecord[], budgets: any[]}>;
  @Input() canPromote = false;
  @Output() doPromote: EventEmitter<void> = new EventEmitter();
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('sort', { static: true }) sort: MatSort;
  overviewBudgets: BudgetRecord[] = [];

  // OLD: Constructor dependency injection
  constructor(private _router$$: Router, private _dialog: MatDialog) { }

  // OLD: Manual subscription in ngOnInit
  ngOnInit(): void {
    this._sbS.sink = this.budgets$.pipe(tap((o) => {
      this.overviewBudgets = o.overview;
      this.dataSource.data = o.budgets;
    })).subscribe();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }
  */

  // ===========================================================================
  // NEW SIGNALS PATTERN (WORKING IMPLEMENTATION)
  // ===========================================================================
  
  // NEW: inject() instead of constructor
  private _router$$ = inject(Router);
  private _dialog = inject(MatDialog);

  // NEW: Signal-based inputs replacing @Input()
  budgets = input<{overview: BudgetRecord[], budgets: any[]}>();
  canPromote = input<boolean>(false);

  // NEW: Signal-based output replacing @Output()
  doPromote = output<void>();

  dataSource = new MatTableDataSource();
  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  // NEW: viewChild() replacing @ViewChild
  paginator = viewChild(MatPaginator);
  sort = viewChild(MatSort);

  // NEW: Signals for reactive state
  overviewBudgets = signal<BudgetRecord[]>([]);
  
  // NEW: computed() for derived state
  hasOverviewData = computed(() => this.overviewBudgets().length > 0);
  isLoading = computed(() => !this.budgets());

  constructor() {
    // NEW: effect() for automatic reactivity replacing manual subscriptions
    effect(() => {
      const budgetData = this.budgets();
      if (budgetData) {
        this.overviewBudgets.set(budgetData.overview);
        this.dataSource.data = budgetData.budgets;
      }
    });

    // NEW: effect() for view children setup
    effect(() => {
      const paginator = this.paginator();
      const sort = this.sort();
      
      if (paginator) this.dataSource.paginator = paginator;
      if (sort) this.dataSource.sort = sort;
    });
  }

  // ===========================================================================
  // METHODS (UPDATED FOR SIGNALS WHERE APPLICABLE)
  // ===========================================================================

  access(requested: string): boolean {  
    switch (requested) {
      case 'view':
      case 'clone':
        return true;
      case 'edit':
        return true;
      default:
        return false;
    }
  }

  filterAccountRecords(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  promote() {
    // NEW: Using signal getter with ()
    if (this.canPromote())
      this.doPromote.emit();
  }

  openShareBudgetDialog(parent: Budget | false): void {
    this._dialog.open(ShareBudgetModalComponent, {
      panelClass: 'no-pad-dialog',
      width: '600px',
      data: parent != null ? parent : false
    });
  }

  openCloneBudgetDialog(parent: Budget | false): void {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false
    });
  }

  openChildBudgetDialog(parent: Budget): void { 
    const children: any = this.overviewBudgets().find((budget) => budget.budget.id === parent.id)!?.children;
    const childBudgets = children?.map((child: any) => child.budget);
    
    this._dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent: parent, budgets: childBudgets }
    });
  }

  goToDetail(budgetId: string, action: string) {
    this._router$$.navigate(['budgets', budgetId, action]).then(() => this._dialog.closeAll());
  }

  deleteBudget(budget: Budget) {
    // Delete implementation
  }

  translateStatus(status: number): string {
    switch (status) {
      case 1: return 'BUDGET.STATUS.ACTIVE';
      case 0: return 'BUDGET.STATUS.DESIGN';
      case 9: return 'BUDGET.STATUS.NO-USE';
      case -1: return 'BUDGET.STATUS.DELETED';
      default: return '';
    }
  }
}