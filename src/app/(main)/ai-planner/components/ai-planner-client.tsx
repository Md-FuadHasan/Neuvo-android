
'use client';

import React from 'react';
import { Sparkles, Bot, LineChart, PieChart as PieChartIcon, Info, DollarSign, PiggyBank, Landmark, Wallet } from 'lucide-react';

import { getBudgetPlan } from '@/app/(main)/ai-planner/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDataCache } from '@/hooks/use-data-cache';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import type { BudgetBlueprint } from '@/lib/financial-engine';

type State = {
    message: string;
    data: BudgetBlueprint | null;
}

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  'hsl(var(--primary))',
  'hsl(var(--accent))',
];

export function AiPlannerClient() {
    const { user, profile } = useAuth();
    const { toast } = useToast();
    const { transactions, savingsGoals, loans, purchases, loading: dataIsLoading, currencySymbol } = useDataCache();
    const [state, setState] = React.useState<State | null>(null);
    const [isPending, setIsPending] = React.useState(false);
    
    async function handleGeneratePlan() {
        if (!user || !profile) {
             toast({
                title: "Authentication Error",
                description: "You must be logged in to generate a plan.",
                variant: "destructive",
            });
            return;
        }

        if (dataIsLoading) {
            toast({
                title: "Please wait",
                description: "Data is still loading. Please try again in a moment.",
            });
            return;
        }

        setIsPending(true);
        setState(null);
        try {
            const plannerData = {
                transactions,
                savingsGoals,
                loans,
                purchases,
                profile,
            };
            
            const result = await getBudgetPlan(plannerData, user.uid);
            
            if (result.message !== "success") {
                toast({
                    title: "Could not generate plan",
                    description: result.message,
                    variant: "destructive",
                });
            }
            setState(result);
        } catch (error: any) {
             toast({
                title: "Error",
                description: error.message || "An unexpected error occurred.",
                variant: "destructive",
            });
        } finally {
            setIsPending(false);
        }
    }
    
    const isLoading = isPending || dataIsLoading;

    const renderResult = () => {
        if (isLoading) {
             return (
                 <div className="space-y-6">
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <Bot className="h-16 w-16 mb-4 text-primary/80 animate-pulse" />
                        <h3 className="text-xl font-semibold">Analyzing Your Financials...</h3>
                        <p className="text-muted-foreground">Our AI is crunching the numbers to build your blueprint.</p>
                        <Skeleton className="h-4 w-3/4 mt-4" />
                        <Skeleton className="h-4 w-1/2 mt-2" />
                    </div>
                </div>
            );
        }

        if (!state?.data) {
             return (
                <Card className="flex flex-col items-center justify-center h-full text-center p-8 shadow-neumorphic border-transparent bg-muted/20">
                    <CardHeader>
                        <div className="mx-auto bg-primary/10 p-4 rounded-full">
                            <Bot className="h-12 w-12 text-primary" />
                        </div>
                        <CardTitle className="mt-4">Ready for your Financial Blueprint?</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground max-w-md mx-auto">Click the button to let our engine analyze your financial data and create a tailored plan to help you reach your goals faster.</p>
                        {state?.message && state.message !== "success" && <p className="text-xs text-destructive mt-4">{state.message}</p>}
                    </CardContent>
                    <CardFooter>
                         <Button
                            size="lg"
                            onClick={handleGeneratePlan}
                            disabled={isLoading}
                            className="w-full max-w-xs mx-auto h-auto py-3 text-base shadow-lg shadow-primary/20"
                        >
                             <Sparkles className="mr-2 h-5 w-5" />
                             Generate My Blueprint
                        </Button>
                    </CardFooter>
                </Card>
            );
        }

        const { data } = state;
        const chartData = data.budgetBreakdown.map(item => ({ name: item.category, value: item.recommendedAmount }));

        return (
            <div className="space-y-6">
                <Card className="shadow-neumorphic">
                    <CardHeader>
                        <CardTitle>Your Financial Blueprint</CardTitle>
                        <CardDescription>{data.summary}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                            <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted/50">
                                <DollarSign className="h-6 w-6 text-green-500"/>
                                <span className="text-sm text-muted-foreground">Avg. Monthly Income</span>
                                <span className="text-xl font-bold">{currencySymbol}{data.monthlyIncome.toFixed(2)}</span>
                            </div>
                            <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted/50">
                                <Wallet className="h-6 w-6 text-orange-500"/>
                                <span className="text-sm text-muted-foreground">Total Budget</span>
                                <span className="text-xl font-bold">{currencySymbol}{data.totalBudget.toFixed(2)}</span>
                            </div>
                            <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted/50">
                                <Landmark className="h-6 w-6 text-red-500"/>
                                <span className="text-sm text-muted-foreground">For Debt</span>
                                <span className="text-xl font-bold">{currencySymbol}{data.amountForDebt.toFixed(2)}</span>
                            </div>
                            <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted/50">
                                <PiggyBank className="h-6 w-6 text-blue-500"/>
                                <span className="text-sm text-muted-foreground">For Savings</span>
                                <span className="text-xl font-bold">{currencySymbol}{data.amountForSavings.toFixed(2)}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <Card className="lg:col-span-3 shadow-neumorphic">
                         <CardHeader>
                            <CardTitle className="flex items-center gap-2"><PieChartIcon className="h-5 w-5"/> Budget Breakdown</CardTitle>
                            <CardDescription>Recommended monthly spending for each category.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-80 pr-4">
                                <div className="space-y-3">
                                {data.budgetBreakdown.map(item => (
                                    <Card key={item.category} className="p-3 shadow-neumorphic">
                                        <div className="grid grid-cols-3 items-center gap-4">
                                            <div className="col-span-1">
                                                <p className="font-semibold">{item.category}</p>
                                                <p className="text-xs text-muted-foreground">{item.comment}</p>
                                            </div>
                                            <div className="col-span-2 text-right">
                                                <p className="font-medium">{currencySymbol}{item.recommendedAmount.toFixed(2)} <span className="text-muted-foreground text-xs"> (Recommended)</span></p>
                                                <p className="text-sm text-muted-foreground">{currencySymbol}{item.actualAmount.toFixed(2)} <span className="text-muted-foreground text-xs">(Your Avg Actual)</span></p>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                    <Card className="lg:col-span-2 shadow-neumorphic flex flex-col">
                        <CardHeader className="text-center pb-2">
                            <CardTitle>Visual Breakdown</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 w-full h-full flex items-center justify-center">
                            <ResponsiveContainer width="100%" height={320}>
                                <PieChart>
                                <Tooltip
                                    cursor={{fill: 'hsl(var(--muted))'}}
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--background))',
                                        borderColor: 'hsl(var(--border))',
                                        borderRadius: 'var(--radius)',
                                    }}
                                    formatter={(value: number) => `${currencySymbol}${value.toFixed(2)}`}
                                />
                                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} fill="#8884d8" labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                                    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                                    return ( percent > 0.05 ?
                                        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central">
                                        {`${(percent * 100).toFixed(0)}%`}
                                        </text> : null
                                    );
                                    }}>
                                    {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                 <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>

                <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle className="text-xl text-primary">Top Recommendations</AlertTitle>
                    <AlertDescription>
                        <ul className="list-disc pl-5 space-y-2 mt-2">
                        {data.topRecommendations.map((tip, index) => (
                            <li key={index}>{tip}</li>
                        ))}
                        </ul>
                    </AlertDescription>
                </Alert>

                <div className="text-center">
                     <Button
                        size="lg"
                        variant="outline"
                        onClick={handleGeneratePlan}
                        disabled={isLoading}
                        className="w-full max-w-xs mx-auto h-auto py-3 text-base shadow-neumorphic"
                    >
                        {isPending ? (
                            <>
                                <Bot className="mr-2 h-5 w-5 animate-spin" />
                                Re-analyzing...
                            </>
                        ) : (
                            <>
                                <Sparkles className="mr-2 h-5 w-5" />
                                Generate Again
                            </>
                        )}
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="h-full">
            <ScrollArea className="h-full pr-4">
                {renderResult()}
            </ScrollArea>
        </div>
    );
}
