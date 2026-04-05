import { type ChangeEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export interface Answer {
    id: number;
    text: string;
    is_correct: 0 | 1;
    question_id: number;
    created_at: string;
    updated_at: string;
}
export interface Question {
    id: number;
    test_id: number;
    text: string;
    type: 'text' | 'single' | 'multiple';
    answers: Answer[];
}
export interface Test {
    id: number;
    title: string;
    description: string;
    created_at: string;
    updated_at: string;
    questions: Question[];
}
export default function Test({ test }: { test: Test }) {
    const [userAnswers, setUserAnswers] = useState<Record<string, string[]>>(
        {},
    );
    const [count, setCount] = useState(0);
    const [isCheck, setIsCheck] = useState(false);

    const checkCorrectAnswers = () => {
        const values = Object.values(userAnswers ?? {});
        let count = 0;

        for (const t of test.questions) {
            for (const ans of t.answers) {
                if (
                    ans.is_correct &&
                    values.some((v) => v.includes(ans.text))
                ) {
                    count += 1;
                }
            }
        }

        setCount(count);
    };

    console.log(userAnswers);

    function addOptionCheckbox(
        q: Question,
        ans: Answer,
        e: ChangeEvent<HTMLInputElement>,
    ) {
        const exists = userAnswers[String(q.id)];

        if (exists && e.target.checked) {
            setUserAnswers((prev) => ({
                ...prev,
                [q.id]: [...exists, ans.text],
            }));
        } else if (exists && !e.target.checked) {
            setUserAnswers((prev) => ({
                ...prev,
                [q.id]: exists.filter((a) => a !== ans.text),
            }));
        } else {
            setUserAnswers((prev) => ({
                ...prev,
                [q.id]: [ans.text],
            }));
        }
    }

    return (
        <section>
            <ul className="flex flex-col items-center justify-center gap-8">
                {test.questions.map((q) => {
                    return (
                        <li key={q.id} className="w-full max-w-450">
                            <Card className="p-4">
                                <h3>{q.text}</h3>
                                <div className="flex flex-wrap items-center justify-between gap-y-2">
                                    {q.answers.map((ans, i) => (
                                        <div
                                            className="flex items-center gap-2"
                                            key={ans.id}
                                        >
                                            {q.type === 'single' && (
                                                <input
                                                    onChange={() =>
                                                        setUserAnswers(
                                                            (prev) => ({
                                                                ...prev,
                                                                [String(q.id)]:
                                                                    [ans.text],
                                                            }),
                                                        )
                                                    }
                                                    id={`radio_${ans.id}_${i}`}
                                                    type="radio"
                                                    name={`radio_${q.id}`}
                                                />
                                            )}
                                            {q.type === 'multiple' && (
                                                <input
                                                    onChange={(e) =>
                                                        addOptionCheckbox(
                                                            q,
                                                            ans,
                                                            e,
                                                        )
                                                    }
                                                    id={`check_${ans.id}_${i}`}
                                                    type="checkbox"
                                                    className="h-5 w-5"
                                                />
                                            )}
                                            {q.type === 'text' && (
                                                <Input
                                                    onChange={(e) =>
                                                        setUserAnswers(
                                                            (prev) => ({
                                                                ...prev,
                                                                [String(q.id)]:
                                                                    [
                                                                        e.target
                                                                            .value,
                                                                    ],
                                                            }),
                                                        )
                                                    }
                                                />
                                            )}
                                            {q.type !== 'text' && (
                                                <label
                                                    className="select-none"
                                                    htmlFor={`check_${ans.id}_${i}`}
                                                >
                                                    {ans.text}
                                                </label>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </li>
                    );
                })}
            </ul>
            <Button
                className="mt-4 h-10 w-full"
                onClick={() => {
                    setIsCheck(true);
                    checkCorrectAnswers();
                }}
            >
                Submit
            </Button>
            {isCheck && (
                <div className="mt-4 mb-4 flex flex-col items-center justify-center">
                    <p className="text-2xl">
                        {Math.floor((count / test.questions.length) * 100)}%
                    </p>
                    <p className="text-2xl">
                        Верных ответов {count} из {test.questions.length}
                    </p>
                </div>
            )}
        </section>
    );
}
