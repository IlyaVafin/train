import { router, useForm, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ChangeEvent, SubmitEvent, useState } from 'react';

interface Test {
    id: number;
    title: string;
    description: string;
    created_at: string;
    updated_at: string;
}

interface TestCreate {
    title: string;
    description: string;
}

export default function Tests() {
    const { tests } = usePage<{ tests: Test[] }>().props;
    const { post, optimistic, data, setData, reset } = useForm({
        title: '',
        description: '',
    });
    function searchTest(e: ChangeEvent<HTMLInputElement>) {
        setQuery(e.target.value);
    }
    const [query, setQuery] = useState('');

    function createTest(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        optimistic<{ tests: TestCreate[] }>((props) => ({
            tests: [
                ...props.tests,
                { title: data.title, description: data.description },
            ],
        }));
        post('/test', {
            onSuccess: () => reset(),
        });
    }

    const searchedTests = tests.filter((t) => t.title.includes(query));

    return (
        <section className="flex flex-col items-center justify-center gap-4 p-10">
            <h1 className="text-3xl font-bold">Create a new test for others</h1>
            <form
                onSubmit={createTest}
                className="flex w-full max-w-2xl flex-col gap-4"
            >
                <div className="">
                    <label className="mb-2 block" htmlFor="title">
                        Test title
                    </label>
                    <Input
                        onChange={(e) => setData('title', e.target.value)}
                        name="title"
                        id="title"
                        placeholder="Enter title..."
                        type="text"
                    />
                </div>
                <div className="">
                    <label className="mb-2 block" htmlFor="description">
                        Test description{' '}
                        <span className="text-gray-400">(optional)</span>
                    </label>
                    <Input
                        onChange={(e) => setData('description', e.target.value)}
                        id="description"
                        name="description"
                        type="text"
                    />
                </div>
                <Button className="w-full">Create</Button>
            </form>
            <h2 className="mt-10 text-3xl font-bold">Or select one</h2>
            <div className="flex w-full max-w-2xl flex-col gap-2">
                <label htmlFor="">Search test</label>
                <Input
                    value={query}
                    onChange={searchTest}
                    className="w-full max-w-2xl"
                />
            </div>
            <ul className="grid w-full max-w-2xl grid-cols-2 gap-4">
                {searchedTests.map((t) => (
                    <li className="h-full w-full" key={t.id}>
                        <Card className="flex h-full w-full flex-col justify-between p-4">
                            <h3>{t.title}</h3>
                            <p>{t.description}</p>
                            <div className="flex flex-col gap-4">
                                <a
                                    className="flex items-center justify-center rounded-[8px] bg-emerald-400 pt-2 pr-4 pb-2 pl-4 text-[14px] font-medium text-[#171717]"
                                    href={`/test/questions/${t.id}`}
                                >
                                    Edit test
                                </a>
                                <a
                                    className="flex items-center justify-center rounded-[8px] bg-[#fafafa] pt-2 pr-4 pb-2 pl-4 text-[14px] font-medium text-[#171717]"
                                    href={`/test/${t.id}`}
                                >
                                    Go to test
                                </a>
                            </div>
                        </Card>
                    </li>
                ))}
            </ul>
        </section>
    );
}
