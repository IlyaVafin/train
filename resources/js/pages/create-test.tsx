import { router, useForm } from '@inertiajs/react';
import { Pencil, Trash } from 'lucide-react';
import { type SubmitEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import type { Test } from './test';
interface CreateQuestion {
    text: string;
}

export type QuestionType = 'single' | 'text' | 'multiple';

export default function CreateTest({ test }: { test: Test }) {
    const { data, optimistic, post, setData, reset } = useForm<CreateQuestion>({
        text: '',
    });

    const {
        data: dataOption,
        optimistic: optimisticOption,
        setData: setOption,
        reset: resetOption,
    } = useForm<{ text: string; is_correct: 0 | 1 }>({
        text: '',
        is_correct: 0,
    });

    const {
        data: optionDataUpdate,
        setData: setUpdateOption,
        optimistic: optimisticUpdate,
        patch,
    } = useForm<{
        text?: string;
        is_correct?: 0 | 1;
    }>({
        is_correct: 0,
        text: '',
    });

    const [isCreate, setIsCreate] = useState(false);
    const [isCreateOption, setIsCreateOption] = useState(false);
    const [isEditOption, setIsEditOption] = useState(false);
    const [optionEditId, setOptionEditId] = useState<number>();
    const [currentId, setCurrentId] = useState<number>();

    function createNewQuestion(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        optimistic<{ test: Test }>((props) => ({
            test: {
                ...props.test,
                questions: [
                    ...props.test.questions,
                    {
                        text: data.text,
                        type: 'text',
                        answers: [],
                        id: Date.now(),
                        test_id: test.id,
                    },
                ],
            },
        }));
        post(`/test/questions/${test.id}`, {
            onSuccess: () => reset(),
        });
    }

    function updateOption(
        e: SubmitEvent<HTMLFormElement>,
        questionId: number,
        answerId: number,
    ) {
        e.preventDefault();
        optimisticUpdate<{ test: Test }>(({ test }) => ({
            test: {
                ...test,
                questions: test.questions.map((q) =>
                    q.id === questionId
                        ? {
                              ...q,
                              answers: q.answers.map((a) =>
                                  answerId === a.id
                                      ? {
                                            ...a,
                                            text:
                                                optionDataUpdate.text ?? a.text,
                                            is_correct:
                                                optionDataUpdate.is_correct ??
                                                a.is_correct,
                                        }
                                      : a,
                              ),
                          }
                        : q,
                ),
            },
        }));
        patch(`/test/question/${answerId}/answer`, {
            onSuccess: () => setIsEditOption(false),
        });
    }

    function updateTypeQuestion(id: number, type: QuestionType) {
        router
            .optimistic<{ test: Test }>((props) => ({
                test: {
                    ...test,
                    questions: props.test.questions.map((q) =>
                        q.id === id ? { ...q, type } : q,
                    ),
                },
            }))
            .patch(`/test/question/${id}`, { type: type });
    }

    function createOption(e: SubmitEvent<HTMLFormElement>, questionId: number) {
        e.preventDefault();
        optimisticOption<{ test: Test }>((props) => ({
            test: {
                ...props.test,
                questions: props.test.questions.map((q) =>
                    q.id === questionId
                        ? {
                              ...q,
                              answers: [
                                  ...(q.answers ?? []),
                                  {
                                      id: Date.now(),
                                      text: dataOption.text,
                                      is_correct: dataOption.is_correct,
                                      question_id: questionId,
                                      created_at: '',
                                      updated_at: '',
                                  },
                              ],
                          }
                        : q,
                ),
            },
        })).post(`/test/question/${questionId}/answer`, {
            onSuccess: () => {
                resetOption();
                setIsCreateOption(false);
            },
        });
    }

    function deleteOption(questionId: number, answerId: number) {
        router
            .optimistic<{ test: Test }>((props) => ({
                test: {
                    ...props.test,
                    questions: props.test.questions.map((q) =>
                        q.id === questionId
                            ? {
                                  ...q,
                                  answers: q.answers.filter(
                                      (ans) => ans.id !== answerId,
                                  ),
                              }
                            : q,
                    ),
                },
            }))
            .delete(`/test/question/answer/${answerId}`);
    }

    function normalizeType(type: string) {
        if (type === 'single' || type === 'multiple') {
            return type[0].toUpperCase() + type.slice(1) + ' ' + 'choice';
        }

        return type[0].toUpperCase() + type.slice(1);
    }

    return (
        <>
            <h1>{test.title}</h1>
            {test.description && <p>{test.description}</p>}
            <Button
                onClick={() => setIsCreate((prev) => !prev)}
                className="mt-10 mb-10 w-full"
            >
                Create new question!
            </Button>
            {isCreate && (
                <form onSubmit={createNewQuestion}>
                    <Card className="p-4">
                        <Input
                            placeholder="Text of question..."
                            onChange={(e) => setData('text', e.target.value)}
                            className="text-white outline-none"
                            type="text"
                        />
                        <Button>Create</Button>
                    </Card>
                </form>
            )}
            {test.questions.length > 0 ? (
                <ul className="mt-4 flex w-full flex-col items-center justify-center gap-4">
                    {test.questions.map((q) => (
                        <li className="flex w-full justify-center" key={q.id}>
                            <Card className="w-full max-w-450 p-4">
                                <div className="flex items-center justify-between">
                                    <p className="text-2xl" key={q.id}>
                                        {q.text}
                                    </p>
                                    <Select
                                        onValueChange={(value: QuestionType) =>
                                            updateTypeQuestion(q.id, value)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue
                                                placeholder={normalizeType(
                                                    q.type,
                                                )}
                                            />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="single">
                                                Single choice
                                            </SelectItem>
                                            <SelectItem value="multiple">
                                                Multiple choice
                                            </SelectItem>
                                            <SelectItem value="text">
                                                Text
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="h-px w-full bg-card-foreground"></div>
                                <div className="">
                                    {q.type !== 'text' && !isCreateOption && (
                                        <button
                                            onClick={() => {
                                                setIsCreateOption(true);
                                                setCurrentId(q.id);
                                            }}
                                            className="mb-2 flex items-center gap-2 opacity-60"
                                        >
                                            {q.type === 'single' && <Radio />}
                                            {q.type === 'multiple' && (
                                                <CheckBox />
                                            )}
                                            Add variant
                                        </button>
                                    )}
                                    {isCreateOption && currentId === q.id && (
                                        <form
                                            onSubmit={(e) =>
                                                createOption(e, q.id)
                                            }
                                            className="mt-2 mb-2 flex max-w-200 items-center gap-4"
                                        >
                                            <Input
                                                onChange={(e) =>
                                                    setOption(
                                                        'text',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Text answer"
                                            />
                                            <div className="flex w-full max-w-30 items-center gap-4">
                                                <Input
                                                    onChange={(e) =>
                                                        setOption(
                                                            'is_correct',
                                                            e.target.checked
                                                                ? 1
                                                                : 0,
                                                        )
                                                    }
                                                    className="h-5 w-5"
                                                    type="checkbox"
                                                />
                                                <label htmlFor="">
                                                    Is correct?
                                                </label>
                                            </div>
                                            <Button>Create</Button>
                                        </form>
                                    )}
                                    <div className="flex flex-col gap-2">
                                        {q.answers &&
                                            q.answers.map((ans) => (
                                                <div
                                                    key={ans.id}
                                                    className="flex items-center gap-2"
                                                >
                                                    {q.type === 'single' && (
                                                        <Radio />
                                                    )}
                                                    {q.type === 'multiple' && (
                                                        <CheckBox />
                                                    )}
                                                    {isEditOption &&
                                                        optionEditId ===
                                                            ans.id && (
                                                            <form
                                                                onSubmit={(e) =>
                                                                    updateOption(
                                                                        e,
                                                                        q.id,
                                                                        ans.id,
                                                                    )
                                                                }
                                                                className="flex items-center gap-4"
                                                            >
                                                                <Input
                                                                    value={
                                                                        optionDataUpdate.text
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setUpdateOption(
                                                                            'text',
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />
                                                                <Input
                                                                    className="h-6 w-6"
                                                                    type="checkbox"
                                                                    checked={Boolean(
                                                                        optionDataUpdate.is_correct,
                                                                    )}
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setUpdateOption(
                                                                            'is_correct',
                                                                            e
                                                                                .target
                                                                                .checked
                                                                                ? 1
                                                                                : 0,
                                                                        )
                                                                    }
                                                                />
                                                                <div className="flex items-center gap-2">
                                                                    <Button>
                                                                        Save
                                                                    </Button>
                                                                    <Button
                                                                        onClick={() =>
                                                                            setIsEditOption(
                                                                                false,
                                                                            )
                                                                        }
                                                                    >
                                                                        Cancel
                                                                    </Button>
                                                                </div>
                                                            </form>
                                                        )}
                                                    {!isEditOption && (
                                                        <p>{ans.text}</p>
                                                    )}
                                                    {isEditOption &&
                                                        ans.id !==
                                                            optionEditId && (
                                                            <p>{ans.text}</p>
                                                        )}
                                                    {((isEditOption &&
                                                        ans.id !==
                                                            optionEditId) ||
                                                        !isEditOption) && (
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => {
                                                                    setIsEditOption(
                                                                        true,
                                                                    );
                                                                    setUpdateOption(
                                                                        'text',
                                                                        ans.text,
                                                                    );
                                                                    setOptionEditId(
                                                                        ans.id,
                                                                    );
                                                                    setUpdateOption(
                                                                        'is_correct',
                                                                        ans.is_correct
                                                                            ? 1
                                                                            : 0,
                                                                    );
                                                                }}
                                                            >
                                                                <Pencil
                                                                    width={20}
                                                                    height={20}
                                                                />
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    deleteOption(
                                                                        q.id,
                                                                        ans.id,
                                                                    )
                                                                }
                                                            >
                                                                <Trash
                                                                    width={20}
                                                                    height={20}
                                                                />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            </Card>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>Вопросов нет</p>
            )}
        </>
    );
}

function Radio() {
    return (
        <span className="border-px block h-5 w-5 rounded-full border border-border bg-black"></span>
    );
}

function CheckBox() {
    return <span className="border-px block h-5 w-5 border"></span>;
}
