import { router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Trash, X } from 'lucide-react';
import { Fragment, useMemo, useState, type SubmitEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Task {
    id: number;
    title: string;
    is_completed: boolean;
    created_at: string;
    updated_at: string;
}

interface TaskCreate {
    title: string;
    is_completed: false;
}
const filtersLabel = ['All', 'Active', 'Completed'];
export default function Task() {
    const page = usePage<{ tasks: Task[] }>();
    const [isEdit, setIsEdit] = useState(false);
    const [currentId, setCurrentId] = useState<number>();
    const [activeFilter, setActiveFilter] = useState('All');
    const [title, setTitle] = useState('');
    const tasks = page.props.tasks;
    const [order, setOrder] = useState<number[] | null>(null);
    const [draggingTaskId, setDraggingTaskId] = useState<number | null>(null);

    const { data, setData, post, errors, processing, optimistic, reset } =
        useForm({
            title: '',
            is_completed: false,
        });

    function submit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        optimistic<{
            tasks: TaskCreate[];
        }>((props) => ({
            tasks: [...props.tasks, { title: data.title, is_completed: false }],
        }));
        post('/task');
        reset();
    }

    function deleteFn(id: number) {
        router
            .optimistic<{ tasks: Task[] }>((props) => ({
                tasks: props.tasks.filter((t) => t.id != id),
            }))
            .delete(`/task/${id}`);
    }

    function updateStatus(id: number, status: boolean) {
        router
            .optimistic<{ tasks: Task[] }>((props) => ({
                tasks: props.tasks.map((t) =>
                    t.id === id ? { ...t, is_completed: status } : t,
                ),
            }))
            .put(`/task/${id}`, {
                is_completed: status,
            });
    }
    function updateTitle(id: number) {
        router
            .optimistic<{ tasks: Task[] }>((props) => ({
                tasks: props.tasks.map((t) =>
                    t.id === id ? { ...t, title: title } : t,
                ),
            }))
            .put(`/task/${id}`, {
                title: title,
            });
    }

    const orderedTasks = useMemo(() => {
        const byId = new Map(tasks.map((t) => [t.id, t]));
        const baseIds = tasks.map((t) => t.id);
        const ids = order ? [...order] : baseIds;

        const normalized = ids.filter((id) => byId.has(id));

        for (const id of baseIds) {
            if (!normalized.includes(id)) {
                normalized.push(id);
            }
        }

        return normalized.map((id) => byId.get(id)!);
    }, [tasks, order]);

    const countOfLeftTasks = orderedTasks.filter(
        (t) => Number(t.is_completed) === 0,
    ).length;

    const filteredTasks = orderedTasks.filter((t) => {
        if (activeFilter === 'Active') {
            return Number(t.is_completed) === 0;
        }

        if (activeFilter === 'Completed') {
            return Number(t.is_completed) === 1;
        }

        return true;
    });

    return (
        <>
            <section className="mt-10 flex w-full flex-col items-center justify-center pb-15">
                <form onSubmit={submit} className="mb-15 w-full max-w-154.75">
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <Input
                                className="h-15 text-2xl placeholder:text-2xl"
                                value={data.title}
                                onChange={(e) =>
                                    setData('title', e.target.value)
                                }
                                type="text"
                                placeholder="Enter task title..."
                            />
                            {errors.title && (
                                <p className="text-red-500">{errors.title}</p>
                            )}
                        </div>
                        <Button
                            className="h-15 w-full max-w-35.75 text-2xl"
                            type="submit"
                            disabled={processing}
                        >
                            <Plus /> Add
                        </Button>
                    </div>
                </form>

                <div className="mb-6 flex w-full max-w-154.75 justify-between">
                    <div className="flex gap-1">
                        {filtersLabel.map((label, i) => (
                            <Fragment key={label}>
                                <button
                                    onClick={() => {
                                        if (activeFilter === label) {
                                            return;
                                        }

                                        setActiveFilter(label);
                                    }}
                                    className={`${activeFilter === label ? 'text-white' : 'text-gray-700'}`}
                                >
                                    {label}
                                </button>
                                {i !== 2 && (
                                    <span className="text-gray-700">|</span>
                                )}
                            </Fragment>
                        ))}
                    </div>
                    <span>{countOfLeftTasks} tasks left</span>
                </div>

                {filteredTasks.length > 0 && (
                    <ul className="flex w-full max-w-154.75 flex-col gap-7.5">
                        {filteredTasks.map((t, i) => (
                            <li
                                draggable
                                onDragStart={(e) => {
                                    e.dataTransfer.effectAllowed = 'move';
                                    setDraggingTaskId(t.id);
                                }}
                                onDragEnd={() => setDraggingTaskId(null)}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    const fromId = draggingTaskId;
                                    const toId = t.id;

                                    if (fromId == null || fromId === toId) {
                                        return;
                                    }

                                    setOrder((prev) => {
                                        const baseIds = tasks.map((x) => x.id);
                                        const current = prev
                                            ? prev.filter((id) =>
                                                  baseIds.includes(id),
                                              )
                                            : baseIds;

                                        const fromIndex = current.indexOf(fromId);
                                        const toIndex = current.indexOf(toId);
                                        if (fromIndex === -1 || toIndex === -1) {
                                            return prev;
                                        }

                                        const next = [...current];
                                        const [moved] = next.splice(fromIndex, 1);
                                        next.splice(toIndex, 0, moved);
                                        return next;
                                    });
                                    setDraggingTaskId(null);
                                }}
                                onDragOver={(e) => e.preventDefault()}
                                className={`flex max-h-21.5 w-full items-center justify-between rounded-xl bg-white p-6 text-[#333333] ${
                                    draggingTaskId === t.id
                                        ? 'opacity-60'
                                        : ''
                                }`}
                                key={t.id}
                            >
                                <div className="flex items-center gap-7.5">
                                    <Input
                                        onChange={(e) => {
                                            updateStatus(
                                                t.id,
                                                e.target.checked,
                                            );
                                        }}
                                        checked={t.is_completed}
                                        type="checkbox"
                                        className="w-4.5 border-none"
                                    />
                                    {isEdit && currentId === t.id && (
                                        <div className="flex gap-2">
                                            <Input
                                                value={title}
                                                onChange={(e) =>
                                                    setTitle(e.target.value)
                                                }
                                            />
                                            <Button
                                                onClick={() => {
                                                    setCurrentId(undefined);
                                                    setTitle('');
                                                    setIsEdit(false);
                                                    updateTitle(t.id);
                                                }}
                                                variant="secondary"
                                            >
                                                Save
                                            </Button>
                                        </div>
                                    )}
                                    {(!isEdit || currentId != t.id) && (
                                        <h2
                                            className={`text-2xl ${t.is_completed ? 'text-[#6A7282] line-through' : ''}`}
                                        >
                                            {t.title}
                                        </h2>
                                    )}
                                </div>
                                <div className="flex gap-7.5">
                                    <button
                                        className="bg-none"
                                        onClick={() => {
                                            setCurrentId(t.id);
                                            setTitle(t.title);
                                            setIsEdit((prev) => !prev);
                                        }}
                                    >
                                        {isEdit && currentId === t.id ? (
                                            <X />
                                        ) : (
                                            <Pencil width={20} height={20} />
                                        )}
                                    </button>
                                    <button onClick={() => deleteFn(t.id)}>
                                        <Trash width={20} height={20} />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
                {filteredTasks.length === 0 && (
                    <h2 className="text-4xl">Задач нет X_X</h2>
                )}
            </section>
        </>
    );
}
