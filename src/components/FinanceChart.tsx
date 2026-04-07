"use client";

import Image from "next/image";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const data = [
  {
    name: "Jan",
    income: 4000,
    expense: 2400,
  },
  {
    name: "Feb",
    income: 3000,
    expense: 1398,
  },
  {
    name: "Mar",
    income: 2000,
    expense: 9800,
  },
  {
    name: "Apr",
    income: 2780,
    expense: 3908,
  },
  {
    name: "May",
    income: 1890,
    expense: 4800,
  },
  {
    name: "Jun",
    income: 2390,
    expense: 3800,
  },
  {
    name: "Jul",
    income: 3490,
    expense: 4300,
  },
  {
    name: "Aug",
    income: 3490,
    expense: 4300,
  },
  {
    name: "Sep",
    income: 3490,
    expense: 4300,
  },
  {
    name: "Oct",
    income: 3490,
    expense: 4300,
  },
  {
    name: "Nov",
    income: 3490,
    expense: 4300,
  },
  {
    name: "Dec",
    income: 3490,
    expense: 4300,
  },
];

const FinanceChart = () => {
  const totalIncome = data.reduce((sum, item) => sum + item.income, 0);
  const totalExpense = data.reduce((sum, item) => sum + item.expense, 0);
  const netProfit = totalIncome - totalExpense;

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 w-full h-full p-5 hover:shadow-lg transition-all duration-200 flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-lg font-bold text-gray-900">Finance Overview</h1>
        <Image src="/moreDark.png" alt="" width={20} height={20} className="cursor-pointer hover:opacity-80" />
      </div>
      <div className="flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            width={500}
            height={300}
            data={data}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tick={{ fill: "#6b7280", fontSize: 12 }}
              tickLine={false}
              tickMargin={10}
            />
            <YAxis axisLine={false} tick={{ fill: "#6b7280", fontSize: 12 }} tickLine={false}  tickMargin={20}/>
            <Tooltip 
              contentStyle={{ 
                borderRadius: "8px", 
                borderColor: "#d1d5db",
                backgroundColor: "#ffffff",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
              }}
            />
            <Legend
              align="center"
              verticalAlign="top"
              wrapperStyle={{ paddingTop: "10px", paddingBottom: "20px" }}
            />
            <Line
              type="monotone"
              dataKey="income"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{ fill: "#2563eb", r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line 
              type="monotone" 
              dataKey="expense" 
              stroke="#dc2626"
              strokeWidth={3}
              dot={{ fill: "#dc2626", r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-3 gap-4 mt-4 text-center">
        <div>
          <p className="text-xs text-gray-600 font-medium">Income</p>
          <p className="text-sm font-bold text-secondary-600">${totalIncome.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-xs text-gray-600 font-medium">Expenses</p>
          <p className="text-sm font-bold text-danger-600">${totalExpense.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-xs text-gray-600 font-medium">Net</p>
          <p className={`text-sm font-bold ${netProfit >= 0 ? 'text-secondary-600' : 'text-danger-600'}`}>
            ${netProfit.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FinanceChart;
