import DashboardChart from "@/components/dashboard-chart";
import MaxWidthWrapper from "@/components/max-width-wrapper";
import { Button } from "@repo/ui/components/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import {
  Users,
  Scissors,
  Calendar,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

const MyStore = () => {
  const analytics = {
    dailyVisitors: [
      { date: "2023-01-01", count: 100 },
      { date: "2023-01-02", count: 200 },
      { date: "2023-01-03", count: 300 },
      { date: "2023-01-04", count: 400 },
      { date: "2023-01-05", count: 500 },
      { date: "2023-01-06", count: 600 },
    ],
    recentCustomers: [
      {
        id: 1,
        name: "Alice",
        date: "2023-01-01",
        service: "Service 1",
        amount: 100,
      },
      {
        id: 2,
        name: "Bob",
        date: "2023-01-02",
        service: "Service 2",
        amount: 200,
      },
      {
        id: 3,
        name: "Charlie",
        date: "2023-01-03",
        service: "Service 3",
        amount: 300,
      },
      {
        id: 4,
        name: "David",
        date: "2023-01-04",
        service: "Service 4",
        amount: 400,
      },
      {
        id: 5,
        name: "Eve",
        date: "2023-01-05",
        service: "Service 5",
        amount: 500,
      },
      {
        id: 6,
        name: "Frank",
        date: "2023-01-06",
        service: "Service 6",
        amount: 600,
      },
    ],
  };
  return (
    <MaxWidthWrapper className="flex justify-center items-center mt-8">
      <div className="space-y-6 p-6">
        <div className="flex justify-between items-center">
          <h1 className="hidden text-2xl font-semibold text-gray-900 dark:text-gray-100 md:inline">
            لوحة التحكم
          </h1>
          <div className="flex gap-4">
            <Select>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="تحليل البيانات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">أسبوعي</SelectItem>
                <SelectItem value="monthly">شهري</SelectItem>
                <SelectItem value="yearly">سنوي</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Main Chart */}
        <div className="flex flex-col justify-center items-center gap-4 md:flex-row">
          <Card className="w-full">
            <CardHeader>
              <CardTitle>الإيرادات اليومية</CardTitle>
              <CardDescription>تحليل الإيرادات على مدار الشهر</CardDescription>
            </CardHeader>
            <CardContent>
              <DashboardChart />
            </CardContent>
          </Card>

          <Card className="w-full">
            <CardHeader>
              <CardTitle>أداء الخدمات</CardTitle>
              <CardDescription>توزيع الخدمات الأكثر طلباً</CardDescription>
            </CardHeader>
            <CardContent>
              <DashboardChart />
            </CardContent>
          </Card>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-emerald-100">إجمالي الإيرادات</p>
                  <h3 className="text-3xl font-bold mt-2">6,700 ر.س</h3>
                  <p className="flex items-center gap-1 text-emerald-100 mt-2 text-sm">
                    <ArrowUpRight className="h-4 w-4" />
                    13% مقارنة بالأسبوع الماضي
                  </p>
                </div>
                <div className="p-3 bg-white/10 rounded-lg">
                  <TrendingUp className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">
                    عدد العملاء
                  </p>
                  <h3 className="text-3xl font-bold mt-2">142</h3>
                  <p className="flex items-center gap-1 text-emerald-600 dark:text-emerald-500 mt-2 text-sm">
                    <ArrowUpRight className="h-4 w-4" />
                    8% مقارنة بالأسبوع الماضي
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                  <Users className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">
                    عدد الخدمات
                  </p>
                  <h3 className="text-3xl font-bold mt-2">98</h3>
                  <p className="flex items-center gap-1 text-emerald-600 dark:text-emerald-500 mt-2 text-sm">
                    <ArrowUpRight className="h-4 w-4" />
                    24% مقارنة بالأسبوع الماضي
                  </p>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg">
                  <Scissors className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">
                    متوسط الحجوزات
                  </p>
                  <h3 className="text-3xl font-bold mt-2">19.1%</h3>
                  <p className="flex items-center gap-1 text-emerald-600 dark:text-emerald-500 mt-2 text-sm">
                    <ArrowUpRight className="h-4 w-4" />
                    2.3% مقارنة بالأسبوع الماضي
                  </p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                  <Calendar className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 gap-6">
          <Card className="bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="text-lg font-medium">آخر العملاء</CardTitle>
              <CardDescription>تفاصيل آخر 5 عملاء</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">
                        العميل
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">
                        التاريخ
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">
                        الخدمة
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">
                        المبلغ
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.recentCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        className="border-b border-gray-200 dark:border-gray-700"
                      >
                        <td className="py-3 px-4">{customer.name}</td>
                        <td className="py-3 px-4">{customer.date}</td>
                        <td className="py-3 px-4">{customer.service}</td>
                        <td className="py-3 px-4">{customer.amount} ر.س</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MaxWidthWrapper>
  );
};

export default MyStore;
