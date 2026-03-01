import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskCardComponent } from './task-card.component';
import { Task } from '../../../core/models/task.model';
import { TaskStatus, TaskPriority } from '../../../core/models/enums';

describe('TaskCardComponent', () => {
  let component: TaskCardComponent;
  let fixture: ComponentFixture<TaskCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCardComponent);
    component = fixture.componentInstance;
    const mockTask: Task = {
      id: '1',
      title: 'Default Task',
      description: '',
      status: TaskStatus.Todo,
      priority: TaskPriority.Low,
      dueDate: '',
      isOverdue: false,
      completedAt: '',
      assignee: { id: 'u', name: 'User', avatar: '', email: '' },
      tags: [],
      createdAt: '',
      updatedAt: '',
    };
    component.task = mockTask;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should define task input', () => {
    expect(component.task).toBeTruthy();
  });

  it('emits edit and delete events', () => {
    const task: Task = {
      id: '1',
      title: 'T',
      description: '',
      status: TaskStatus.Todo,
      priority: TaskPriority.Low,
      dueDate: '',
      isOverdue: false,
      completedAt: '',
      assignee: { id: 'u', name: '', avatar: '', email: '' },
      tags: [],
      createdAt: '',
      updatedAt: '',
    };
    component.task = task;
    fixture.detectChanges();

    const editSpy = vi.spyOn(component.edit, 'emit');
    const deleteSpy = vi.spyOn(component.delete, 'emit');

    component.onEdit();
    component.onDelete();

    expect(editSpy).toHaveBeenCalledWith(task);
    expect(deleteSpy).toHaveBeenCalledWith(task);
  });
});
