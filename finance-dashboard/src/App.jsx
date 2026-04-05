import { useEffect, useState } from "react"
import {
 BarChart,
 Bar,
 XAxis,
 YAxis,
 Tooltip,
 ResponsiveContainer,
 PieChart,
 Pie,
 Cell,
 Legend,
} from "recharts"
import initialTransactions from "./data/transactions"

function App() {
 const [transactions, setTransactions] = useState(() => {
 const savedTransactions = localStorage.getItem("finance-transactions")
 return savedTransactions
 ? JSON.parse(savedTransactions)
 : initialTransactions
 })

 const [selectedType, setSelectedType] = useState("all")
 const [searchText, setSearchText] = useState("")
 const [sortBy, setSortBy] = useState("newest")
 const [role, setRole] = useState("Viewer")
 const [showForm, setShowForm] = useState(false)

 const [formData, setFormData] = useState({
 date: "",
 description: "",
 category: "",
 type: "expense",
 amount: "",
 })

 useEffect(() => {
 localStorage.setItem(
 "finance-transactions",
 JSON.stringify(transactions)
 )
 }, [transactions])

 const totalIncome = transactions
 .filter((item) => item.type === "income")
 .reduce((sum, item) => sum + item.amount, 0)

 const totalExpenses = transactions
 .filter((item) => item.type === "expense")
 .reduce((sum, item) => sum + item.amount, 0)

 const totalBalance = totalIncome - totalExpenses

 const filteredTransactions = transactions
 .filter((item) => {
 const matchesType =
 selectedType === "all" || item.type === selectedType

 const matchesSearch =
item.description.toLowerCase().includes(searchText.toLowerCase()) ||
item.category.toLowerCase().includes(searchText.toLowerCase())

 return matchesType && matchesSearch
 })
 .sort((a, b) => {
 if (sortBy === "newest") {
 return new Date(b.date) - new Date(a.date)
 }

 if (sortBy === "oldest") {
 return new Date(a.date) - new Date(b.date)
 }

 if (sortBy === "amountLow") {
 return a.amount - b.amount
 }

 if (sortBy === "amountHigh") {
 return b.amount - a.amount
 }

 return 0
 })

 const expenseTransactions = transactions.filter(
 (item) => item.type === "expense"
 )

 const incomeTransactions = transactions.filter(
 (item) => item.type === "income"
 )

 const categoryTotals = {}

 expenseTransactions.forEach((item) => {
 if (categoryTotals[item.category]) {
 categoryTotals[item.category] += item.amount
 } else {
 categoryTotals[item.category] = item.amount
 }
 })

 let highestCategory = "No expense data"
 let highestAmount = 0

 for (let category in categoryTotals) {
 if (categoryTotals[category] > highestAmount) {
 highestAmount = categoryTotals[category]
 highestCategory = category
 }
 }

 const barChartData = transactions.map((item) => ({
 date: item.date.slice(5),
 amount: item.amount,
 }))

 const pieChartData = Object.keys(categoryTotals).map((category) => ({
 name: category,
 value: categoryTotals[category],
 }))

 const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed", "#0891b2"]

 const handleChange = (e) => {
 const { name, value } = e.target
 setFormData({
 ...formData,
 [name]: value,
 })
 }

 const handleAddTransaction = (e) => {
 e.preventDefault()

 if (
 !formData.date ||
 !formData.description ||
 !formData.category ||
 !formData.type ||
 !formData.amount
 ) {
 alert("Please fill all fields")
 return
 }

 const newTransaction = {
 id: Date.now(),
 date: formData.date,
 description: formData.description,
 category: formData.category,
 type: formData.type,
 amount: Number(formData.amount),
 }

 setTransactions([newTransaction, ...transactions])

 setFormData({
 date: "",
 description: "",
 category: "",
 type: "expense",
 amount: "",
 })

 setShowForm(false)
 }

 const handleResetData = () => {
 const confirmReset = window.confirm(
 "Are you sure you want to reset all data to original transactions?"
 )

 if (confirmReset) {
 setTransactions(initialTransactions)
 localStorage.removeItem("finance-transactions")
 setSelectedType("all")
 setSearchText("")
 setSortBy("newest")
 setShowForm(false)
 }
 }

 return (
 <div className="app">
 <header className="header">
 <div>
 <h1>Finance Dashboard</h1>
 <p>Track your income and expenses easily</p>
 </div>

 <div className="role-box">
 <label htmlFor="role">Role: </label>
 <select
 id="role"
 value={role}
 onChange={(e) => setRole(e.target.value)}
 >
 <option>Viewer</option>
 <option>Admin</option>
 </select>
 </div>
 </header>

 <section className="section">
 <h2>Summary</h2>
 <div className="summary-grid">
 <div className="card">
 <h3>Total Balance</h3>
 <p>₹ {totalBalance}</p>
 </div>

 <div className="card">
 <h3>Total Income</h3>
 <p>₹ {totalIncome}</p>
 </div>

 <div className="card">
 <h3>Total Expenses</h3>
 <p>₹ {totalExpenses}</p>
 </div>
 </div>
 </section>

 <section className="section">
 <h2>Charts</h2>
 <div className="charts-grid">
 <div className="card chart-card">
 <h3>Transaction Amount by Date</h3>
 <ResponsiveContainer width="100%" height={300}>
 <BarChart data={barChartData}>
 <XAxis dataKey="date" />
 <YAxis />
 <Tooltip />
 <Bar dataKey="amount" fill="#2563eb" radius={[6, 6, 0, 0]} />
 </BarChart>
 </ResponsiveContainer>
 </div>

 <div className="card chart-card">
 <h3>Expenses by Category</h3>
 <ResponsiveContainer width="100%" height={300}>
 <PieChart>
 <Pie
 data={pieChartData}
 dataKey="value"
 nameKey="name"
 outerRadius={100}
 label
 >
 {pieChartData.map((entry, index) => (
 <Cell
 key={entry.name}
 fill={COLORS[index % COLORS.length]}
 />
 ))}
 </Pie>
 <Tooltip />
 <Legend />
 </PieChart>
 </ResponsiveContainer>
 </div>
 </div>
 </section>

 <section className="section">
 <div className="transactions-header">
 <h2>Transactions</h2>

 <div className="action-buttons">
 {role === "Admin" && (
 <button
 className="add-btn"
 onClick={() => setShowForm(!showForm)}
 >
 {showForm ? "Close Form" : "+ Add Transaction"}
 </button>
 )}

 <button className="reset-btn" onClick={handleResetData}>
 Reset Data
 </button>
 </div>
 </div>

 {role === "Admin" && showForm && (
 <form className="card form-grid" onSubmit={handleAddTransaction}>
 <input
 type="date"
 name="date"
 value={formData.date}
 onChange={handleChange}
 />

 <input
 type="text"
 name="description"
 placeholder="Description"
 value={formData.description}
 onChange={handleChange}
 />

 <input
 type="text"
 name="category"
 placeholder="Category"
 value={formData.category}
 onChange={handleChange}
 />

 <select
 name="type"
 value={formData.type}
 onChange={handleChange}
 >
 <option value="income">Income</option>
 <option value="expense">Expense</option>
 </select>

 <input
 type="number"
 name="amount"
 placeholder="Amount"
 value={formData.amount}
 onChange={handleChange}
 />

 <button type="submit" className="add-btn">
 Save Transaction
 </button>
 </form>
 )}

 <div className="filter-bar">
 <label htmlFor="typeFilter">Filter by Type: </label>
 <select
 id="typeFilter"
 value={selectedType}
 onChange={(e) => setSelectedType(e.target.value)}
 >
 <option value="all">All</option>
 <option value="income">Income</option>
 <option value="expense">Expense</option>
 </select>

 <input
 type="text"
 placeholder="Search by description or category"
 value={searchText}
 onChange={(e) => setSearchText(e.target.value)}
 />

 <select
 value={sortBy}
 onChange={(e) => setSortBy(e.target.value)}
 >
 <option value="newest">Sort: Newest First</option>
 <option value="oldest">Sort: Oldest First</option>
 <option value="amountLow">Amount: Low to High</option>
 <option value="amountHigh">Amount: High to Low</option>
 </select>
 </div>

 <div className="table-wrapper card">
 <table>
 <thead>
 <tr>
 <th>Date</th>
 <th>Description</th>
 <th>Category</th>
 <th>Type</th>
 <th>Amount</th>
 </tr>
 </thead>

 <tbody>
 {filteredTransactions.length > 0 ? (
 filteredTransactions.map((item) => (
 <tr key={item.id}>
 <td>{item.date}</td>
 <td>{item.description}</td>
 <td>{item.category}</td>
 <td>{item.type}</td>
 <td>₹ {item.amount}</td>
 </tr>
 ))
 ) : (
 <tr>
 <td colSpan="5">No transactions found</td>
 </tr>
 )}
 </tbody>
 </table>
 </div>
 </section>

 <section className="section">
 <h2>Insights</h2>
 <div className="insights-grid">
 <div className="card small-card">
 <h3>Highest Spending Category</h3>
 <p>{highestCategory}</p>
 <span>₹ {highestAmount}</span>
 </div>

 <div className="card small-card">
 <h3>Income Transactions</h3>
 <p>{incomeTransactions.length}</p>
 </div>

 <div className="card small-card">
 <h3>Expense Transactions</h3>
 <p>{expenseTransactions.length}</p>
 </div>
 </div>
 </section>
 </div>
 )
}

export default App