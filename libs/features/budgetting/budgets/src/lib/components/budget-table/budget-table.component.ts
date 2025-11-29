// REFACTORED WITH ANGULAR SIGNALS PATTERN
// Demonstrating migration from RxJS to Signals in child component

// ORIGINAL IMPORTS (commented):
// import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
// import { MatTable, MatTableDataSource } from '@angular/material/table';
// import { MatPaginator } from '@angular/material/paginator';
// import { MatDialog } from '@angular/material/dialog';
// import { MatSort } from '@angular/material/sort';
// import { Router } from '@angular/router';
// import { SubSink } from 'subsink';
// import { Observable, tap } from 'rxjs';
// import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';
// import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
// import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
// import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

/**
 * ORIGINAL RXJS PATTERN:
 * - @Input() budgets$: Observable<{overview: BudgetRecord[], budgets: any[]}>;
 * - Manual subscription management with SubSink
 * - ngOnInit with pipe/tap/subscribe
 * - @ViewChild for template references
 * 
 * NEW SIGNALS PATTERN:
 * - budgets = input<{overview: BudgetRecord[], budgets: any[]}>();
 * - Automatic reactivity with effect()
 * - viewChild() instead of @ViewChild
 * - output() instead of @Output EventEmitter
 * - standalone: true for zoneless components
 */
export class BudgetTableComponent {

  // OLD RXJS APPROACH:
  // private _sbS = new SubSink();
  // @Input() budgets$: Observable<{overview: BudgetRecord[], budgets: any[]}>;
  // @Input() canPromote = false;
  // @Output() doPromote: EventEmitter<void> = new EventEmitter();
  // @ViewChild(MatPaginator) paginator: MatPaginator;
  // overviewBudgets: BudgetRecord[] = [];

  // NEW SIGNALS APPROACH:
  // budgets = input<{overview: BudgetRecord[], budgets: any[]}>();
  // canPromote = input<boolean>(false);
  // doPromote = output<void>();
  // paginator = viewChild(MatPaginator);
  // sort = viewChild(MatSort);
  // overviewBudgets = signal<BudgetRecord[]>([]);
  // hasOverviewData = computed(() => this.overviewBudgets().length > 0);

  // OLD: Constructor dependency injection
  // constructor(private _router$$: Router, private _dialog: MatDialog) { }

  // NEW: Using inject()
  // private _router$$ = inject(Router);
  // private _dialog = inject(MatDialog);

  // OLD: Manual subscription in ngOnInit
  // ngOnInit(): void {
  //   this._sbS.sink = this.budgets$.pipe(tap((o) => {
  //     this.overviewBudgets = o.overview;
  //     this.dataSource.data = o.budgets;
  //   })).subscribe();
  // }

  // NEW: Automatic reactivity with effect()
  // constructor() {
  //   effect(() => {
  //     const budgetData = this.budgets();
  //     if (budgetData) {
  //       this.overviewBudgets.set(budgetData.overview);
  //       this.dataSource.data = budgetData.budgets;
  //     }
  //   });
  //
  //   effect(() => {
  //     const paginator = this.paginator();
  //     const sort = this.sort();
  //     if (paginator) this.dataSource.paginator = paginator;
  //     if (sort) this.dataSource.sort = sort;
  //   });
  // }

  // Template would be updated from:
  // *ngIf="budgets$ | async as budgets"
  // To:
  // @if (budgets()) { ... }

  // Methods remain largely the same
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
    // Filter logic
  }

  promote() {
    // OLD: if (this.canPromote) this.doPromote.emit();
    // NEW: if (this.canPromote()) this.doPromote.emit();
  }

  openShareBudgetDialog(parent: any | false): void {
    // Dialog logic
  }

  openCloneBudgetDialog(parent: any | false): void {
    // Dialog logic
  }

  openChildBudgetDialog(parent: any): void { 
    // Dialog logic
  }

  goToDetail(budgetId: string, action: string) {
    // Navigation logic
  }

  deleteBudget(budget: any) {
    // Delete logic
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