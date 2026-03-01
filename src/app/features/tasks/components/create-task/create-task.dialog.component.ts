import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormControl,
  Validators,
  FormsModule,
} from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { Task } from '../../../../core/models/task.model';
import { User } from './../../../../core/models/user.model';
import { TaskStatus, TaskPriority } from '../../../../core/models/enums';
import { ApiService } from '../../../../core/services/api.service';
import { TaskStore } from '../../state/task.store';
import { futureDateValidator } from '../../../../shared/validators/date.validator';

/**
 * Create/Edit Task Dialog Component
 * Form for creating and editing tasks
 */
@Component({
  selector: 'app-create-task-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
  ],
  templateUrl: './create-task.dialog.component.html',
  styleUrl: './create-task.dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateTaskDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private store = inject(TaskStore);
  private dialogRef = inject(MatDialogRef<CreateTaskDialogComponent>);
  private dialogData = inject(MAT_DIALOG_DATA, { optional: true }) as Task | undefined;

  form!: FormGroup;
  isEditMode = false;
  assignees: User[] = [];
  loadingAssignees = true;
  newTag = '';

  readonly statuses = [TaskStatus.Todo, TaskStatus.InProgress, TaskStatus.Done];
  readonly priorities = [TaskPriority.High, TaskPriority.Medium, TaskPriority.Low];

  constructor() {
    this.isEditMode = !!this.dialogData;
  }

  ngOnInit(): void {
    this.initializeForm();
    this.loadAssignees();
  }

  private initializeForm(): void {
    const assigneeId = this.dialogData?.assignee?.id ?? '';
    this.form = this.fb.group({
      title: [this.dialogData?.title || '', [Validators.required, Validators.minLength(3)]],
      description: [
        this.dialogData?.description || '',
        [Validators.required, Validators.minLength(10)],
      ],
      priority: [this.dialogData?.priority || TaskPriority.Medium, Validators.required],
      status: [this.dialogData?.status || TaskStatus.Todo, Validators.required],
      dueDate: [this.dialogData?.dueDate || '', [Validators.required, futureDateValidator]],
      assigneeId: [assigneeId || '', Validators.required],
      tags: [this.dialogData?.tags || []],
    });

    // Dynamic Form Control Example
    const statusControl = this.form.get('status');
    if (statusControl) {
      statusControl.valueChanges.subscribe((status: TaskStatus) => {
        if (status === TaskStatus.Done && !this.form.contains('completedAt')) {
          this.form.addControl('completedAt', new FormControl(new Date(), Validators.required));
        } else if (status !== TaskStatus.Done && this.form.contains('completedAt')) {
          this.form.removeControl('completedAt');
        }
      });
    }

    if (this.dialogData?.status === TaskStatus.Done) {
      this.form.addControl(
        'completedAt',
        this.fb.control(this.dialogData.completedAt || new Date(), Validators.required),
      );
    }
  }

  private loadAssignees(): void {
    this.loadingAssignees = true;
    this.api.getUsers().subscribe({
      next: (res) => {
        this.assignees = res.users || [];
        this.loadingAssignees = false;
      },
      error: () => {
        this.loadingAssignees = false;
      },
    });
  }

  addTag(): void {
    if (this.newTag.trim()) {
      const tagsControl = this.form.get('tags');
      if (tagsControl) {
        const tags = (tagsControl.value as string[]) || [];
        if (!tags.includes(this.newTag.trim())) {
          this.form.patchValue({ tags: [...tags, this.newTag.trim()] });
          this.newTag = '';
        }
      }
    }
  }

  removeTag(tag: string): void {
    const tagsControl = this.form.get('tags');
    if (tagsControl) {
      const tags = (tagsControl.value as string[]) || [];
      this.form.patchValue({ tags: tags.filter((t: string) => t !== tag) });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const formValue = this.form.value;
    const assignee = this.assignees.find((a) => a.id === formValue.assigneeId);

    if (!assignee) return;

    const dueDate =
      formValue.dueDate instanceof Date ? formValue.dueDate.toISOString() : formValue.dueDate;

    const taskData = {
      title: formValue.title,
      description: formValue.description,
      priority: formValue.priority,
      status: formValue.status,
      dueDate,
      assignee,
      tags: formValue.tags,
      ...(this.form.contains('completedAt') ? { completedAt: formValue.completedAt } : {}),
    };

    if (this.isEditMode && this.dialogData) {
      this.store.update(this.dialogData.id, taskData);
    } else {
      this.store.create(taskData);
    }

    this.dialogRef.close();
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
