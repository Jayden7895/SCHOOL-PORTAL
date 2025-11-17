import React, { useState, useMemo, useEffect } from 'react';
import type { Student, FeeStatement, User } from '../types';
import StudentSelector from './StudentSelector';
import SummaryCard from './SummaryCard';
import { BanknotesIcon, ReceiptPercentIcon, ExclamationTriangleIcon, ArrowDownTrayIcon, PrinterIcon, PhoneIcon, ClipboardIcon, CheckIcon } from './icons/Icons';

interface FinanceProps {
  user: User;
  students: Student[];
}

const PaymentInstructions = () => {
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    if (!navigator.clipboard) {
      // Fallback for http or older browsers
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed"; // prevent scrolling to bottom
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        setCopied(key);
        setTimeout(() => setCopied(null), 2000);
      } catch (err) {
        console.error('Fallback: Oops, unable to copy', err);
      }
      document.body.removeChild(textArea);
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    }, (err) => {
      console.error('Async: Could not copy text: ', err);
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-sm">
      <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">
        How to Pay School Fees
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bank Payment */}
        <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
          <div className="flex items-center mb-3">
            <BanknotesIcon className="w-6 h-6 text-brand-blue mr-3" />
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100">Bank Deposit / Transfer</h3>
          </div>
          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <p><strong>Bank Name:</strong> Equity Bank Kenya</p>
            <p><strong>Branch:</strong> Westlands Branch</p>
            <p><strong>Account Name:</strong> Kenya School</p>
            <div className="flex items-center justify-between">
              <p><strong>Account Number:</strong> <span className="font-mono bg-gray-200 dark:bg-gray-600 px-1 rounded">01234567891011</span></p>
              <button onClick={() => copyToClipboard('01234567891011', 'bank')} title="Copy account number" className="text-gray-400 hover:text-brand-blue p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue">
                <span className="sr-only">Copy account number</span>
                {copied === 'bank' ? <CheckIcon className="w-5 h-5 text-green-500" /> : <ClipboardIcon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
        {/* M-Pesa Payment */}
        <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
          <div className="flex items-center mb-3">
            <PhoneIcon className="w-6 h-6 text-green-500 mr-3" />
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100">M-Pesa Paybill</h3>
          </div>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <li>Go to M-PESA on your phone</li>
            <li>Select "Lipa na M-PESA"</li>
            <li>Select "Pay Bill" option</li>
            <li>
                <div className="flex items-center justify-between">
                    <span>Enter Business no. <strong className="font-mono bg-gray-200 dark:bg-gray-600 px-1 rounded">543210</strong></span>
                    <button onClick={() => copyToClipboard('543210', 'mpesa')} title="Copy paybill number" className="text-gray-400 hover:text-brand-blue p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue">
                        <span className="sr-only">Copy paybill number</span>
                         {copied === 'mpesa' ? <CheckIcon className="w-5 h-5 text-green-500" /> : <ClipboardIcon className="w-5 h-5" />}
                    </button>
                </div>
            </li>
            <li>Enter Account no. (Student's Admission Number)</li>
            <li>Enter the amount to pay</li>
            <li>Enter your M-PESA PIN and Send</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

const Finance: React.FC<FinanceProps> = ({ user, students }) => {
  const defaultStudentId = useMemo(() => {
    if (user.role === 'Student') {
      const studentUser = students.find(s => s.name === user.name);
      return studentUser?.id || students[0]?.id || null;
    }
    return students[0]?.id || null;
  }, [user, students]);

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(defaultStudentId);
  const [selectedTermIndex, setSelectedTermIndex] = useState<number>(0);
  
  const selectedStudent = useMemo(() => 
    students.find(student => student.id === selectedStudentId), 
    [selectedStudentId, students]
  );
  
  const sortedFinanceHistory = useMemo(() => {
    if (!selectedStudent || !selectedStudent.financeHistory) return [];
    return [...selectedStudent.financeHistory].sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year;
        return b.term - a.term;
    });
  }, [selectedStudent]);

  useEffect(() => {
    // Reset to the latest term when student changes
    setSelectedTermIndex(0);
  }, [selectedStudentId]);

  const currentFeeStatement = useMemo((): FeeStatement | undefined => {
    if (sortedFinanceHistory.length === 0) return undefined;
    return sortedFinanceHistory[selectedTermIndex];
  }, [sortedFinanceHistory, selectedTermIndex]);


  const totalPaid = useMemo(() => {
    return currentFeeStatement?.payments.reduce((acc, payment) => acc + payment.amount, 0) || 0;
  }, [currentFeeStatement]);

  const canSelectStudent = user.role === 'Parent' || user.role === 'Administrator';


  if (!selectedStudent) {
    return (
      <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Finance Overview</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Select a student to view their financial records.</p>
        </div>
        {canSelectStudent && <StudentSelector students={students} selectedStudentId={selectedStudentId} onSelectStudent={setSelectedStudentId} />}
         <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">No Student Selected</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Please select a student to view their financial records.</p>
        </div>
      </div>
    );
  }
  
  const handleStudentSelect = (id: string) => {
      setSelectedStudentId(id);
      setSelectedTermIndex(0); // Reset term selection on new student
  }

  const formatCurrency = (amount: number) => `Ksh ${amount.toLocaleString()}`;

  return (
    <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Finance Overview</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Financial records for {selectedStudent.name}</p>
        </div>

        <div className="flex flex-wrap items-end gap-6">
            {canSelectStudent && (
                <StudentSelector students={students} selectedStudentId={selectedStudentId} onSelectStudent={handleStudentSelect} />
            )}
            {sortedFinanceHistory.length > 1 && (
                <div className="max-w-md">
                    <label htmlFor="term-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Select Term
                    </label>
                    <select
                        id="term-select"
                        value={selectedTermIndex}
                        onChange={(e) => setSelectedTermIndex(Number(e.target.value))}
                        className="block w-full pl-3 pr-10 py-2.5 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md shadow-sm"
                    >
                        {sortedFinanceHistory.map((statement, index) => (
                            <option key={`${statement.year}-${statement.term}`} value={index}>
                                Term {statement.term}, {statement.year} {index === 0 ? '(Latest)' : ''}
                            </option>
                        ))}
                    </select>
                </div>
            )}
        </div>

        {!currentFeeStatement ? (
             <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">No Financial Data Available</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-2">There are no financial records for this student.</p>
            </div>
        ) : (
            <>
                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <SummaryCard 
                        title={`Term ${currentFeeStatement.term} Total Fees`}
                        value={formatCurrency(currentFeeStatement.total)} 
                        icon={<BanknotesIcon />}
                        color="bg-blue-500"
                    />
                    <SummaryCard 
                        title="Total Paid" 
                        value={formatCurrency(totalPaid)}
                        icon={<ReceiptPercentIcon />}
                        color="bg-green-500"
                    />
                    <SummaryCard 
                        title="Outstanding Balance" 
                        value={formatCurrency(currentFeeStatement.balance)}
                        icon={<ExclamationTriangleIcon />}
                        color={currentFeeStatement.balance > 0 ? "bg-red-500" : "bg-gray-500"}
                    />
                </div>

                {/* Main Content Area */}
                <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-sm">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b dark:border-gray-700 pb-4 mb-4">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">
                                Fee Statement - Term {currentFeeStatement.term}, {currentFeeStatement.year}
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Due Date: {new Date(currentFeeStatement.dueDate).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-2 mt-4 sm:mt-0">
                            <button 
                                onClick={() => alert(`Downloading statement for ${selectedStudent.name}...`)}
                                className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                                <ArrowDownTrayIcon/> Download
                            </button>
                            <button 
                                onClick={() => window.print()}
                                className="inline-flex items-center gap-2 justify-center py-2 px-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue">
                                <PrinterIcon/> Print
                            </button>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                        {/* Fee Breakdown */}
                        <div className="lg:col-span-3">
                            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100 mb-2">Fee Breakdown</h3>
                            <div className="overflow-x-auto border dark:border-gray-700 rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Item Description</th>
                                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {currentFeeStatement.items.map((item, index) => (
                                            <tr key={index}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">{item.description}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200 text-right">{formatCurrency(item.amount)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-gray-50 dark:bg-gray-700/50">
                                        <tr>
                                            <td className="px-6 py-3 text-right text-sm font-bold text-gray-800 dark:text-gray-100 uppercase">Total</td>
                                            <td className="px-6 py-3 text-right text-sm font-bold text-gray-800 dark:text-gray-100">{formatCurrency(currentFeeStatement.total)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>

                        {/* Payment History */}
                        <div className="lg:col-span-2">
                            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100 mb-2">Payment History</h3>
                            <div className="overflow-x-auto border dark:border-gray-700 rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                                        <tr>
                                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Receipt #</th>
                                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Method</th>
                                            <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {currentFeeStatement.payments.length > 0 ? currentFeeStatement.payments.map(payment => (
                                            <tr key={payment.id}>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">{new Date(payment.date).toLocaleDateString()}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">{payment.receiptNumber}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">{payment.method}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200 text-right">{formatCurrency(payment.amount)}</td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={4} className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400">No payments recorded for this term.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                    <tfoot className="bg-gray-50 dark:bg-gray-700/50">
                                        <tr>
                                            <td colSpan={3} className="px-4 py-3 text-right text-sm font-bold text-gray-800 dark:text-gray-100 uppercase">Total Paid</td>
                                            <td className="px-4 py-3 text-right text-sm font-bold text-gray-800 dark:text-gray-100">{formatCurrency(totalPaid)}</td>
                                        </tr>
                                        <tr>
                                            <td colSpan={3} className="px-4 py-3 text-right text-sm font-bold text-gray-800 dark:text-gray-100 uppercase">Balance</td>
                                            <td className={`px-4 py-3 text-right text-sm font-bold ${currentFeeStatement.balance > 0 ? 'text-red-500' : 'text-green-500'}`}>{formatCurrency(currentFeeStatement.balance)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                
                <PaymentInstructions />
            </>
        )}
    </div>
  );
};

export default Finance;