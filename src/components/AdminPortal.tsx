import React, { useState, useEffect } from 'react';
import { User, PaymentRecord, AuditLog, Category } from '../types';
import { AdminCampaignManager } from './AdminCampaignManager';
import { AdminSiteManager } from './AdminSiteManager';
import {
  ShieldCheck, CheckCircle2, XCircle, Clock, Users,
  CreditCard, FileText, AlertCircle, LogOut, Settings
} from 'lucide-react';

interface AdminPortalProps {
  currentUser: User;
  token: string;
  onLogout: () => void;
  categories: Category[];
}

interface PricingSettings {
  monthlyPrice: number;
  regularMonthlyPrice: number;
  introMonthlyPrice: number;
  annualBasePrice: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
}

interface CustomerIdMilestone {
  milestone: number;
  message: string;
  enabled: boolean;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  currentUser,
  token,
  onLogout,
  categories
}) => {
  const [activeTab, setActiveTab] = useState<
    'users' | 'customers' | 'payments' | 'payment-settings' | 'audit' | 'pricing' | 'marketing' | 'website'
  >('users');

  const [customers, setCustomers] = useState<User[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedNewsCategory, setSelectedNewsCategory] = useState('');
  const [newsTesting, setNewsTesting] = useState(false);
  const [newsTestResult, setNewsTestResult] = useState<any>(null);
  const [newsTestSummary, setNewsTestSummary] = useState('');

  const [categoryPicker, setCategoryPicker] = useState<{
    mode: 'create' | 'edit';
    accountType?: 'user' | 'customer';
    accountId?: string;
    fields: { firstName: string; surname: string; email: string; mobileNumber: string };
    category: string;
  } | null>(null);



  // Pricing settings
  const [pricing, setPricing] = useState<PricingSettings | null>(null);
  const [monthlyPriceInput, setMonthlyPriceInput] = useState('');
  const [gstRateInput, setGstRateInput] = useState('');
  const [pricingLoading, setPricingLoading] = useState(false);
  const [pricingSaving, setPricingSaving] = useState(false);
  const [pricingError, setPricingError] = useState('');
  const [pricingMessage, setPricingMessage] = useState('');
  const [introMonthlyPriceInput, setIntroMonthlyPriceInput] = useState('21');
  const [launchOffer, setLaunchOffer] = useState<any>(null);
  const [launchOfferLoading, setLaunchOfferLoading] = useState(false);
  const [launchOfferSaving, setLaunchOfferSaving] = useState(false);
  const [launchOfferError, setLaunchOfferError] = useState('');
  const [launchOfferMessage, setLaunchOfferMessage] = useState('');

  const [customerIdMilestones, setCustomerIdMilestones] = useState<CustomerIdMilestone[]>([]);
  const [milestoneNumberInput, setMilestoneNumberInput] = useState('');
  const [milestonesLoading, setMilestonesLoading] = useState(false);
  const [milestonesSaving, setMilestonesSaving] = useState(false);
  const [milestonesError, setMilestonesError] = useState('');
  const [milestonesMessage, setMilestonesMessage] = useState('');

  const [paymentSettings, setPaymentSettings] = useState({
    accountName: '', accountNumber: '', bankName: '', upiId: '', upiQrCode: '',
    internationalBeneficiaryName: '', internationalBankName: '', internationalAccountNumber: '',
    internationalIban: '', internationalSwiftBic: '', internationalBankAddress: '',
    internationalRoutingCode: '', internationalCurrency: '', internationalPaymentInstructions: ''
  });
  const [paymentSettingsLoading, setPaymentSettingsLoading] = useState(false);
  const [paymentSettingsSaving, setPaymentSettingsSaving] = useState(false);
  const [paymentSettingsError, setPaymentSettingsError] = useState('');
  const [paymentSettingsMessage, setPaymentSettingsMessage] = useState('');

  const fetchPaymentSettings = async () => {
    setPaymentSettingsLoading(true);
    setPaymentSettingsError('');
    try {
      const response = await fetch('/api/admin/payment-settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load payment settings.');
      setPaymentSettings({
        accountName: data.accountName || '',
        accountNumber: data.accountNumber || '',
        bankName: data.bankName || '',
        upiId: data.upiId || '',
        upiQrCode: data.upiQrCode || '',
        internationalBeneficiaryName: data.internationalBeneficiaryName || '',
        internationalBankName: data.internationalBankName || '',
        internationalAccountNumber: data.internationalAccountNumber || '',
        internationalIban: data.internationalIban || '',
        internationalSwiftBic: data.internationalSwiftBic || '',
        internationalBankAddress: data.internationalBankAddress || '',
        internationalRoutingCode: data.internationalRoutingCode || '',
        internationalCurrency: data.internationalCurrency || '',
        internationalPaymentInstructions: data.internationalPaymentInstructions || ''
      });
    } catch (err: any) {
      setPaymentSettingsError(err.message || 'Unable to load payment settings.');
    } finally {
      setPaymentSettingsLoading(false);
    }
  };

  const handleQrImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setPaymentSettingsError('Please choose a PNG, JPG or WEBP image.');
      event.target.value = '';
      return;
    }
    if (file.size > 512 * 1024) {
      setPaymentSettingsError('The QR image must be 512 KB or smaller.');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPaymentSettings(current => ({
        ...current,
        upiQrCode: String(reader.result || '')
      }));
      setPaymentSettingsError('');
      setPaymentSettingsMessage('QR image selected. Click Save Payment Settings to apply it.');
    };
    reader.onerror = () => setPaymentSettingsError('Unable to read the selected QR image.');
    reader.readAsDataURL(file);
  };

  const handleSavePaymentSettings = async () => {
    setPaymentSettingsSaving(true);
    setPaymentSettingsError('');
    setPaymentSettingsMessage('');
    try {
      const response = await fetch('/api/admin/payment-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(paymentSettings)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to save payment settings.');
      setPaymentSettings(data);
      setPaymentSettingsMessage('Payment details and UPI QR code have been saved.');
    } catch (err: any) {
      setPaymentSettingsError(err.message || 'Unable to save payment settings.');
    } finally {
      setPaymentSettingsSaving(false);
    }
  };

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');

    try {
      const [custRes, payRes, auditRes] = await Promise.all([
        fetch('/api/admin/customers', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('/api/admin/payments', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('/api/admin/audit-logs', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (!custRes.ok || !payRes.ok || !auditRes.ok) {
        throw new Error(
          'Customer, payment or audit data could not be loaded.'
        );
      }

      const custData = await custRes.json();
      const payData = await payRes.json();
      const auditData = await auditRes.json();

      setCustomers(custData);
      setPayments(payData);
      setAuditLogs(auditData);
    } catch (err: any) {
      setError(err.message || 'Unable to load administration data.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPricing = async () => {
    setPricingLoading(true);
    setPricingError('');
    setPricingMessage('');

    try {
      const response = await fetch('/api/admin/pricing', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load pricing settings.');
      }

      setPricing(data);
      setMonthlyPriceInput(String(data.monthlyPrice));
      setIntroMonthlyPriceInput(String(data.introMonthlyPrice ?? 21));
      setGstRateInput(String(data.gstRate));
    } catch (err: any) {
      setPricingError(
        err.message || 'Unable to load pricing settings.'
      );
    } finally {
      setPricingLoading(false);
    }
  };

  const fetchLaunchOffer = async () => {
    setLaunchOfferLoading(true);
    setLaunchOfferError('');
    try {
      const response = await fetch('/api/admin/launch-offer', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load Launch Mode status.');
      setLaunchOffer(data);
    } catch (err: any) {
      setLaunchOfferError(err.message || 'Unable to load Launch Mode status.');
    } finally {
      setLaunchOfferLoading(false);
    }
  };

  const fetchCustomerIdMilestones = async () => {
    setMilestonesLoading(true);
    setMilestonesError('');
    try {
      const response = await fetch('/api/admin/customer-id-milestones', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load Customer ID milestones.');
      setCustomerIdMilestones(Array.isArray(data.milestones) ? data.milestones : []);
    } catch (err: any) {
      setMilestonesError(err.message || 'Unable to load Customer ID milestones.');
    } finally {
      setMilestonesLoading(false);
    }
  };

  const handleSaveCustomerIdMilestones = async () => {
    setMilestonesSaving(true);
    setMilestonesError('');
    setMilestonesMessage('');
    try {
      const response = await fetch('/api/admin/customer-id-milestones', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ milestones: customerIdMilestones })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to save Customer ID milestones.');
      setCustomerIdMilestones(Array.isArray(data.milestones) ? data.milestones : []);
      setMilestonesMessage('Customer ID Telegram milestone alerts have been saved.');
    } catch (err: any) {
      setMilestonesError(err.message || 'Unable to save Customer ID milestones.');
    } finally {
      setMilestonesSaving(false);
    }
  };

  const handleAddCustomerIdMilestone = () => {
    const milestone = Number(milestoneNumberInput);
    if (!Number.isSafeInteger(milestone) || milestone < 1 || milestone > 9999999) {
      setMilestonesError('Enter a whole Customer ID between 1 and 9,999,999.');
      return;
    }
    if (customerIdMilestones.some(item => item.milestone === milestone)) {
      setMilestonesError('This Customer ID milestone already exists.');
      return;
    }
    setCustomerIdMilestones(current => [...current, {
      milestone,
      message: `🎉 MyDigitAsset has reached Customer ID ${String(milestone).padStart(7, '0')}!`,
      enabled: true
    }].sort((left, right) => left.milestone - right.milestone));
    setMilestoneNumberInput('');
    setMilestonesError('');
    setMilestonesMessage('');
  };

  useEffect(() => {
    fetchAdminData();
    fetchPricing();
    fetchLaunchOffer();
    fetchCustomerIdMilestones();
    fetchPaymentSettings();
  }, [token]);

  const handleActivateLaunchOffer = async () => {
    if (!window.confirm('Activate Go Live now? Only successful public registrations from this point onward will count. This action cannot be reversed.')) return;
    setLaunchOfferSaving(true);
    setLaunchOfferError('');
    setLaunchOfferMessage('');
    try {
      const response = await fetch('/api/admin/launch-offer', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to activate Go Live.');
      setLaunchOffer(data);
      setLaunchOfferMessage('Go Live has been activated. The first qualifying public registration will now count as 1 of 100.');
    } catch (err: any) {
      setLaunchOfferError(err.message || 'Unable to activate Go Live.');
    } finally {
      setLaunchOfferSaving(false);
    }
  };

  const handleSavePricing = async () => {
    setPricingError('');
    setPricingMessage('');

    const monthlyPrice = Number(monthlyPriceInput);
    const gstRate = Number(gstRateInput);

    if (!Number.isFinite(monthlyPrice) || monthlyPrice <= 0) {
      setPricingError('Enter a valid monthly price greater than zero.');
      return;
    }

    if (!Number.isFinite(gstRate) || gstRate < 0 || gstRate > 100) {
      setPricingError('GST rate must be between 0 and 100.');
      return;
    }

    setPricingSaving(true);

    try {
      const response = await fetch('/api/admin/pricing', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          monthlyPrice,
          introMonthlyPrice: Number(introMonthlyPriceInput),
          gstRate
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to save pricing settings.');
      }

      setPricing(data);
      setMonthlyPriceInput(String(data.monthlyPrice));
      setIntroMonthlyPriceInput(String(data.introMonthlyPrice ?? 21));
      setGstRateInput(String(data.gstRate));

      setPricingMessage(
        'Pricing settings have been saved successfully.'
      );
    } catch (err: any) {
      setPricingError(
        err.message || 'Unable to save pricing settings.'
      );
    } finally {
      setPricingSaving(false);
    }
  };


  useEffect(() => {
    if (!selectedNewsCategory && categories.length > 0) {
      setSelectedNewsCategory(categories[0].id);
    }
  }, [categories, selectedNewsCategory]);

  const handleTestSelectedNewsCategory = async () => {
    const selectedCategory = categories.find(category => category.id === selectedNewsCategory);
    if (!selectedCategory) {
      setNewsTestSummary('Please select a category first.');
      return;
    }
    if (!confirm(`Send a clearly labelled test news digest to the ${selectedCategory.title} Telegram channel? This tests only this one category. Normal scheduled deliveries will not be changed.`)) return;

    setNewsTesting(true);
    setNewsTestResult(null);
    setNewsTestSummary('Testing ' + selectedCategory.title + '…');
    try {
      const response = await fetch('/api/admin/news/test/channel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ categoryId: selectedCategory.id })
      });
      const data = await response.json();
      const result = data.result || data;
      setNewsTestResult(result);
      if (!response.ok || result.status !== 'sent') {
        throw new Error(result.error || data.error || 'The selected category test failed.');
      }
      setNewsTestSummary(`Test successful: ${selectedCategory.title} · ${result.storyCount || 0} stories sent.`);
    } catch (err: any) {
      setNewsTestSummary('Test failed: ' + (err.message || 'Unknown error'));
    } finally {
      setNewsTesting(false);
    }
  };

  const handleVerifyPayment = async (
    paymentId: string,
    action: 'approve' | 'reject'
  ) => {
    if (action === 'reject' && !confirm(
      'Reject this payment? The customer account will be stopped immediately, and MyDigitAsset will ask Telegram to remove the customer from the linked category channel. Continue?'
    )) return;
    try {
      const res = await fetch(
        `/api/admin/payments/${encodeURIComponent(paymentId)}/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ action })
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to verify payment.');
      }

      alert(data.message || (action === 'approve' ? 'Payment approved.' : 'Payment rejected.'));
      await fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSetCustomerStatus = async (
    customerId: string,
    status: string
  ) => {
    try {
      const res = await fetch(
        `/api/admin/customers/${customerId}/status`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || 'Failed to update customer status.'
        );
      }

      fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleResetPassword = async (customerId: string, email: string) => {
    if (!confirm(`Invalidate the current password for ${email}? They will need to use Forgot Password with their registered email and mobile number.`)) return;
    try {
      const res = await fetch(`/api/admin/customers/${customerId}/reset-password`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to require a password reset.');
      alert(data.message || 'Password reset required.');
      fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCreateAccount = async (accountType: 'user' | 'customer') => {
    const firstName = prompt(`New ${accountType}: first name`);
    if (!firstName?.trim()) return;
    const surname = prompt('Surname (optional)') || '';
    const email = prompt('Email address');
    if (!email?.trim()) return;
    const mobileNumber = prompt('10-digit Indian mobile number');
    if (!mobileNumber?.trim()) return;
    if (categories.length === 0) {
      alert('No news categories are available. Please add a category first.');
      return;
    }
    setCategoryPicker({
      mode: 'create',
      accountType,
      fields: { firstName, surname, email, mobileNumber },
      category: categories[0].id
    });
  };

  const handleEditAccount = async (account: User) => {
    const firstName = prompt('First name', account.firstName || account.name.split(' ')[0] || '');
    if (firstName === null) return;
    const surname = prompt('Surname', account.surname || '');
    if (surname === null) return;
    const email = prompt('Email address', account.email);
    if (email === null) return;
    const mobileNumber = prompt('10-digit Indian mobile number', account.mobileNumber || '');
    if (mobileNumber === null) return;
    if (categories.length === 0) {
      alert('No news categories are available. Please add a category first.');
      return;
    }
    setCategoryPicker({
      mode: 'edit',
      accountId: account.id,
      fields: { firstName, surname, email, mobileNumber },
      category: categories.find(item => item.id === account.category)?.id || categories[0].id
    });
  };

  const handleSaveCategorySelection = async () => {
    if (!categoryPicker) return;
    const selection = categoryPicker;
    const endpoint = selection.mode === 'create'
      ? '/api/admin/customers'
      : `/api/admin/customers/${selection.accountId}`;
    try {
      const res = await fetch(endpoint, {
        method: selection.mode === 'create' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...selection.fields,
          category: selection.category,
          ...(selection.mode === 'create' ? { accountType: selection.accountType } : {})
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || (selection.mode === 'create' ? 'Could not create account.' : 'Could not update account.'));
      setCategoryPicker(null);
      alert(data.message || (selection.mode === 'create' ? 'Account created.' : 'Account updated.'));
      await fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLifecycleChange = async (account: User, action: 'active' | 'deactivated' | 'transferred') => {
    const transferredTo = action === 'transferred' ? (prompt('Enter receiving person / company (optional):') || '') : '';
    if (!confirm(`${action.toUpperCase()} account ${account.customerNumber || account.id} — ${account.name || account.email}?`)) return;
    try {
      const response = await fetch(`/api/admin/customers/${encodeURIComponent(account.id)}/lifecycle`, {
        method:'POST', headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
        body:JSON.stringify({action,transferredTo})
      });
      const data=await response.json();
      if(!response.ok) throw new Error(data.error || 'Could not update account.');
      alert(data.message || 'Account status updated.'); await fetchAdminData();
    } catch(err:any) { alert(err.message || 'Could not update account.'); }
  };

  const handleDeleteSelectedAccounts = async () => {
    const visibleAccounts = customers.filter(c =>
      activeTab === 'customers' ? c.accountType === 'customer' : c.accountType !== 'customer'
    );
    const selectedAccounts = visibleAccounts.filter(c => selectedAccountIds.includes(c.id));
    if (selectedAccounts.length === 0) {
      alert('Select at least one ' + (activeTab === 'customers' ? 'customer' : 'user') + ' to delete.');
      return;
    }

    const accountList = selectedAccounts
       .map(account => `• ${account.name || account.email} (Customer ID ${account.customerNumber || account.id})`)
      .join('\n');
    const accountLabel = activeTab === 'customers' ? 'customer' : 'user';
    const confirmed = confirm(
      `MARK ONLY THESE ${selectedAccounts.length} SELECTED ${accountLabel.toUpperCase()}(S) AS DELETED?\n\n${accountList}\n\nAccess will be revoked. Permanent customer IDs and financial history will be retained. Other accounts remain untouched.`
    );
    if (!confirmed) return;

    try {
      const results = await Promise.all(selectedAccounts.map(async account => {
        const response = await fetch(`/api/admin/customers/${encodeURIComponent(account.id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error((account.name || account.email) + ': ' + (data.error || 'Deletion failed.'));
        }
        return account.id;
      }));
      setSelectedAccountIds(current => current.filter(id => !results.includes(id)));
      alert(`Successfully marked ${results.length} selected ${accountLabel}(s) as Deleted. Customer IDs remain reserved.`);
      await fetchAdminData();
    } catch (err: any) {
      alert(err.message || 'One or more selected accounts could not be deleted. Refresh the list to check the result.');
      await fetchAdminData();
    }
  };

  const handleDeleteAccount = async (account: User) => {
    const confirmed = confirm(
      `MARK ${account.name} (Customer ID ${account.customerNumber || account.id}) AS DELETED? Access will be revoked; customer ID and payment history will be retained.`
    );
    if (!confirmed) return;
    try {
      const res = await fetch(`/api/admin/customers/${account.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not delete account.');
      alert(data.message || 'Account deleted.');
      await fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleExportAccounts = async () => {
    try {
      const res = await fetch(`/api/admin/customers/export.csv?type=${activeTab}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'CSV export failed.');
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = activeTab === 'customers' ? 'mydigitasset-customers.csv' : 'mydigitasset-users.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (
    currentUser.email !== 'mihirkapuria@gmail.com' ||
    currentUser.role !== 'admin'
  ) {
    return (
      <div className="py-24 max-w-xl mx-auto px-6 text-center space-y-4">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>

        <h2 className="text-2xl font-bold text-slate-900">
          Access Restricted
        </h2>

        <p className="text-sm text-slate-600">
          This account does not have administrative privileges. Please sign in with the authorized administrator account.
        </p>
      </div>
    );
  }

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 space-y-8">

        {/* ADMIN HEADER */}
        <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              Authorized Administrator Portal
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight">
              System Administration
            </h1>

            <p className="text-sm text-slate-400">
              Verified Administrator
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <label htmlFor="admin-news-category" className="text-xs font-semibold text-slate-300">
              Test one category
            </label>
            <select
              id="admin-news-category"
              value={selectedNewsCategory}
              onChange={(event) => {
                setSelectedNewsCategory(event.target.value);
                setNewsTestResult(null);
                setNewsTestSummary('');
              }}
              disabled={newsTesting || categories.length === 0}
              className="min-w-64 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              {categories.length === 0 && <option value="">No categories available</option>}
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.title}</option>
              ))}
            </select>
            <button
              onClick={handleTestSelectedNewsCategory}
              disabled={newsTesting || !selectedNewsCategory}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white"
            >
              {newsTesting ? 'Testing…' : 'Test Selected Category'}
            </button>
            <button onClick={() => setActiveTab('marketing')} className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950">Ad Hoc Advertisement</button>

            <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-xl border border-slate-700 flex-wrap">
              <button
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                  activeTab === 'users' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                Users ({customers.filter(c => c.accountType !== 'customer').length})
              </button>
              <button
                onClick={() => setActiveTab('customers')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                  activeTab === 'customers' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                Customers ({customers.filter(c => c.accountType === 'customer').length})
              </button>

              <button
                onClick={() => setActiveTab('payments')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                  activeTab === 'payments'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Payments ({payments.filter(p => p.status === 'pending').length} Pending)
              </button>

              <button
                onClick={() => setActiveTab('payment-settings')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                  activeTab === 'payment-settings'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Payment Settings
              </button>

              <button
                onClick={() => setActiveTab('audit')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                  activeTab === 'audit'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" />
                Audit Logs ({auditLogs.length})
              </button>

              <button
                onClick={() => setActiveTab('website')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                  activeTab === 'website'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" />
                Website Content
              </button>

              <button
                onClick={() => setActiveTab('marketing')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                  activeTab === 'marketing'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Settings className="w-4 h-4" />
                Campaigns & Channels
              </button>

              <button
                onClick={() => setActiveTab('pricing')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 ${
                  activeTab === 'pricing'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Settings className="w-4 h-4" />
                Pricing
              </button>
            </div>

            <button
              onClick={onLogout}
              title="Log out of System Administration"
              aria-label="Log out"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white rounded-xl bg-red-600 hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-2 focus:ring-offset-slate-900 transition-colors shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {error && activeTab !== 'pricing' && activeTab !== 'payment-settings' && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {error}
          </div>
        )}

        {newsTestSummary && (
          <div className="p-4 rounded-xl bg-violet-50 border border-violet-200 text-violet-900 space-y-2">
            <p className="text-sm font-semibold">{newsTestSummary}</p>
            {newsTestResult?.status === 'sent' && (
              <p className="text-xs">
                Telegram message ID(s): {(newsTestResult.messageIds || []).join(', ') || 'confirmed'}
              </p>
            )}
            {newsTestResult?.status === 'failed' && newsTestResult.error && (
              <p className="text-xs text-red-700">{newsTestResult.error}</p>
            )}
          </div>
        )}

        {/* PAYMENT SETTINGS TAB */}
        {activeTab === 'payment-settings' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">UPI & Bank Payment Settings</h3>
              <p className="text-xs text-slate-500 mt-2">
                Update the payment details shown to customers. Uploading a new QR image replaces the existing one.
              </p>
            </div>
            <div className="p-6 md:p-8 max-w-2xl space-y-5">
              {paymentSettingsLoading && <p className="text-sm text-slate-500">Loading payment settings...</p>}
              {paymentSettingsError && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{paymentSettingsError}</div>}
              {paymentSettingsMessage && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm"><CheckCircle2 className="w-4 h-4 inline mr-2" />{paymentSettingsMessage}</div>}
              {!paymentSettingsLoading && (
                <>
                  {([
                    ['accountNumber', 'Bank account number'],
                    ['bankName', 'Bank name'],
                    ['upiId', 'UPI ID']
                  ] as const).map(([key, label]) => (
                    <div key={key}>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
                      <input
                        type="text"
                        value={paymentSettings[key]}
                        onChange={event => setPaymentSettings(current => ({ ...current, [key]: event.target.value }))}
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-slate-900"
                      />
                    </div>
                  ))}
                  <div className="border-t border-slate-200 pt-5 space-y-4">
                    <div>
                      <h4 className="font-bold text-slate-900">International Bank Transfer (SWIFT / Wire / RTGS)</h4>
                      <p className="text-xs text-slate-500 mt-1">Keep these details ready for international customers. Leave fields blank until international payments are enabled. SWIFT/BIC is commonly used for cross-border transfers; local RTGS rules may differ by country.</p>
                    </div>
                    {([
                      ['internationalBeneficiaryName', 'Beneficiary / Business Name'],
                      ['internationalBankName', 'Bank Name'],
                      ['internationalAccountNumber', 'Account Number'],
                      ['internationalIban', 'IBAN (if applicable)'],
                      ['internationalSwiftBic', 'SWIFT / BIC Code'],
                      ['internationalBankAddress', 'Bank Address'],
                      ['internationalRoutingCode', 'Routing / Sort / ABA Code (if applicable)'],
                      ['internationalCurrency', 'Currency to accept (e.g. USD, GBP, EUR)']
                    ] as const).map(([key, label]) => (
                      <div key={key}>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
                        <input
                          type="text"
                          value={paymentSettings[key]}
                          onChange={event => setPaymentSettings(current => ({ ...current, [key]: event.target.value }))}
                          placeholder={key === 'internationalCurrency' ? 'e.g. USD' : ''}
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-slate-900"
                        />
                      </div>
                    ))}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Additional international payment instructions</label>
                      <textarea
                        rows={3}
                        value={paymentSettings.internationalPaymentInstructions}
                        onChange={event => setPaymentSettings(current => ({ ...current, internationalPaymentInstructions: event.target.value }))}
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-slate-900"
                        placeholder="Optional instructions for international bank transfers"
                      />
                    </div>
                  </div>
                  <div className="border-t border-slate-200 pt-5 space-y-3">
                    <div>
                      <h4 className="font-bold text-slate-900">UPI QR Code</h4>
                      <p className="text-xs text-slate-500 mt-1">Upload a clear PNG, JPG or WEBP QR image (maximum 512 KB).</p>
                    </div>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleQrImageChange}
                      className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                    />
                    {paymentSettings.upiQrCode && (
                      <div className="flex flex-wrap items-start gap-4">
                        <img src={paymentSettings.upiQrCode} alt="Current UPI QR code" className="w-44 h-44 object-contain rounded-xl border border-slate-200 bg-white p-2" />
                        <button
                          type="button"
                          onClick={() => setPaymentSettings(current => ({ ...current, upiQrCode: '' }))}
                          className="px-3 py-2 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                        >
                          Remove QR Code
                        </button>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleSavePaymentSettings}
                    disabled={paymentSettingsSaving || (
                      !paymentSettings.upiId.trim() &&
                      !paymentSettings.upiQrCode &&
                      ![
                        paymentSettings.internationalBeneficiaryName, paymentSettings.internationalBankName,
                        paymentSettings.internationalAccountNumber, paymentSettings.internationalIban,
                        paymentSettings.internationalSwiftBic, paymentSettings.internationalBankAddress,
                        paymentSettings.internationalRoutingCode, paymentSettings.internationalCurrency
                      ].some(value => value.trim())
                    )}
                    className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors text-sm disabled:opacity-50"
                  >
                    {paymentSettingsSaving ? 'Saving...' : 'Save Payment Settings'}
                  </button>
                  <p className="text-xs text-slate-500">
                    UPI details and the QR code are shown in the payment window. International bank details are also shown there when at least one international bank field is filled in. You can prepare those details now and leave them blank until needed.
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {/* PRICING TAB */}
        {activeTab === 'pricing' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">
                Subscription Pricing Settings
              </h3>
              <p className="text-xs text-slate-500 mt-2">
                Set the monthly category price and GST rate.
                Changes will be used for future customer payment calculations.
              </p>
            </div>

            <div className="p-6 md:p-8 max-w-2xl space-y-6">
              {pricingLoading && (
                <p className="text-sm text-slate-500">
                  Loading pricing settings...
                </p>
              )}

              {pricingError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {pricingError}
                </div>
              )}

              {pricingMessage && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
                  <CheckCircle2 className="w-4 h-4 inline mr-2" />
                  {pricingMessage}
                </div>
              )}

              {!pricingLoading && pricing && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Monthly price per category (₹)
                    </label>

                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={monthlyPriceInput}
                      onChange={e => setMonthlyPriceInput(e.target.value)}
                      disabled={Boolean(launchOffer?.live)}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-slate-900"
                    />

                    <p className="text-xs text-slate-500 mt-1">
                      Current monthly price: ₹{pricing.monthlyPrice.toFixed(2)}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Introductory monthly price per category (₹) — first 100
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={introMonthlyPriceInput}
                      onChange={e => setIntroMonthlyPriceInput(e.target.value)}
                      disabled={Boolean(launchOffer?.live)}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-slate-900"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Introductory price: ₹{pricing.introMonthlyPrice.toFixed(2)} per month, before GST.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      GST rate (%)
                    </label>

                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={gstRateInput}
                      onChange={e => setGstRateInput(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-slate-900"
                    />

                    <p className="text-xs text-slate-500 mt-1">
                      Current GST rate: {pricing.gstRate}%
                    </p>
                  </div>

                  <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
                    <h4 className="font-bold text-slate-900">
                      Current Annual Price Calculation
                    </h4>

                    <div className="flex justify-between text-sm text-slate-600">
                      <span>Monthly price</span>
                      <span>₹{pricing.monthlyPrice.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-sm text-slate-600">
                      <span>Annual base price (12 months)</span>
                      <span>₹{pricing.annualBasePrice.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-sm text-slate-600">
                      <span>GST ({pricing.gstRate}%)</span>
                      <span>₹{pricing.gstAmount.toFixed(2)}</span>
                    </div>

                    <div className="border-t border-slate-200 pt-3 flex justify-between font-bold text-slate-900">
                      <span>Total annual payment</span>
                      <span className="text-indigo-600">
                        ₹{pricing.totalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleSavePricing}
                    disabled={pricingSaving}
                    className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors text-sm disabled:opacity-50"
                  >
                    {pricingSaving
                      ? 'Saving pricing settings...'
                      : 'Save Pricing Settings'}
                  </button>

                  <p className="text-xs text-slate-500">
                    The server calculates the payment amount using these
                    saved settings. Customers cannot choose or alter the
                    payment amount themselves.
                  </p>
                </>
              )}

              {!pricingLoading && !pricing && !pricingError && (
                <p className="text-sm text-slate-500">
                  Pricing settings are not available.
                </p>
              )}

              <div className="mt-8 border-t border-slate-200 pt-6 space-y-4">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Launch Mode — First 100 Registrations</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Test registrations before Go Live do not count. After activation, every successful public free-trial registration counts. Admin-created accounts do not count.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-700">Launch status</span>
                    <span className={`text-xs font-bold rounded-full px-3 py-1 ${launchOffer?.live ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {launchOfferLoading ? 'Checking...' : launchOffer?.live ? 'LIVE' : 'TEST MODE'}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-slate-900">
                    {launchOffer?.count || 0} / 100
                    <span className="text-sm font-medium text-slate-500 ml-2">qualifying registrations</span>
                  </div>
                  {launchOffer?.activatedAt && (
                    <p className="text-xs text-slate-500">Activated: {new Date(launchOffer.activatedAt).toLocaleString()}</p>
                  )}
                  {launchOffer?.alertSentAt && (
                    <p className="text-xs text-emerald-700 font-semibold">The 100th-registration Telegram alert has been sent.</p>
                  )}
                  {launchOfferError && <p className="text-sm text-red-700">{launchOfferError}</p>}
                  {launchOfferMessage && <p className="text-sm text-emerald-700">{launchOfferMessage}</p>}
                  {!launchOffer?.live && (
                    <button
                      onClick={handleActivateLaunchOffer}
                      disabled={launchOfferSaving || launchOfferLoading || pricingSaving || !pricing}
                      className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-semibold disabled:opacity-50"
                    >
                      {launchOfferSaving ? 'Activating...' : 'Go Live — Start Counting First 100'}
                    </button>
                  )}
                  {launchOffer?.live && (
                    <p className="text-xs text-slate-600">Go Live is permanent and cannot be reset from the dashboard.</p>
                  )}
                </div>
              </div>

              <div className="mt-8 border-t border-slate-200 pt-6 space-y-4">
                <div>
                  <h4 className="text-base font-bold text-slate-900">Custom Customer ID Telegram Alerts</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Alerts use the existing sequential Customer ID counter. When a newly assigned ID exactly matches an enabled milestone, one Telegram message is sent to the administrator. No separate customer counting is used.
                  </p>
                </div>

                {milestonesLoading && <p className="text-sm text-slate-500">Loading Customer ID milestones...</p>}
                {milestonesError && <p className="text-sm text-red-700">{milestonesError}</p>}
                {milestonesMessage && <p className="text-sm text-emerald-700">{milestonesMessage}</p>}

                <div className="space-y-4">
                  {customerIdMilestones.map((item, index) => (
                    <div key={item.milestone} className="rounded-2xl border border-slate-200 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <label className="text-sm font-semibold text-slate-700">
                          Customer ID milestone
                          <input
                            type="number"
                            min="1"
                            max="9999999"
                            step="1"
                            value={item.milestone}
                            onChange={event => {
                              const value = Number(event.target.value);
                              setCustomerIdMilestones(current => current.map((entry, i) => i === index
                                ? { ...entry, milestone: value }
                                : entry));
                              setMilestonesMessage('');
                            }}
                            className="mt-1 block w-48 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </label>
                        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={item.enabled}
                            onChange={event => setCustomerIdMilestones(current => current.map((entry, i) => i === index
                              ? { ...entry, enabled: event.target.checked }
                              : entry))}
                          />
                          Enabled
                        </label>
                        <button
                          type="button"
                          onClick={() => setCustomerIdMilestones(current => current.filter((_, i) => i !== index))}
                          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          Delete milestone
                        </button>
                      </div>
                      <label className="block text-sm font-semibold text-slate-700">
                        Telegram message
                        <textarea
                          rows={3}
                          maxLength={1000}
                          value={item.message}
                          onChange={event => setCustomerIdMilestones(current => current.map((entry, i) => i === index
                            ? { ...entry, message: event.target.value }
                            : entry))}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal"
                        />
                      </label>
                      <p className="text-xs text-slate-500">
                        Optional placeholders: {'{milestone}'} and {'{customer_id}'}
                      </p>
                    </div>
                  ))}
                  {customerIdMilestones.length === 0 && !milestonesLoading && (
                    <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No custom Customer ID alerts have been added.</p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="number"
                    min="1"
                    max="9999999"
                    step="1"
                    value={milestoneNumberInput}
                    onChange={event => setMilestoneNumberInput(event.target.value)}
                    placeholder="Enter milestone ID, e.g. 500"
                    className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomerIdMilestone}
                    disabled={milestonesLoading || milestonesSaving || customerIdMilestones.length >= 100}
                    className="rounded-xl border border-indigo-200 px-4 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
                  >
                    Add milestone
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleSaveCustomerIdMilestones}
                  disabled={milestonesLoading || milestonesSaving}
                  className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {milestonesSaving ? 'Saving alerts...' : 'Save Customer ID Alerts'}
                </button>
              </div>

              <button
                onClick={() => { fetchPricing(); fetchLaunchOffer(); }}
                disabled={pricingLoading || pricingSaving || launchOfferLoading}
                className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 disabled:opacity-50"
              >
                Refresh pricing and launch status
              </button>
            </div>
          </div>
        )}

        {/* OTHER ADMIN TABS */}
        {activeTab !== 'pricing' && (
          loading ? (
            <div className="py-20 text-center text-slate-500 text-sm">
              Loading administration data...
            </div>
          ) : (
            <>
              {/* WEBSITE CMS, BLOG, TOOLS AND ADSENSE */}
              {activeTab === 'website' && (
                <AdminSiteManager token={token} />
              )}

              {/* PROMOTIONS, CATEGORY CHANNELS AND AFFILIATE ANALYTICS */}
              {activeTab === 'marketing' && (
                <AdminCampaignManager token={token} />
              )}

              {/* CUSTOMERS TAB */}
              {(activeTab === 'users' || activeTab === 'customers') && (
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900">
                      {activeTab === 'customers' ? 'Paid Customers' : 'Free-Tier Users'} Management
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-slate-500 font-mono">
                        Total: {customers.filter(c => activeTab === 'customers' ? c.accountType === 'customer' : c.accountType !== 'customer').length}
                      </span>
                      <button onClick={() => handleCreateAccount(activeTab === 'customers' ? 'customer' : 'user')} className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
                        Add {activeTab === 'customers' ? 'Customer' : 'User'}
                      </button>
                      <button
                        onClick={handleDeleteSelectedAccounts}
                        disabled={!customers.some(c =>
                          (activeTab === 'customers' ? c.accountType === 'customer' : c.accountType !== 'customer') &&
                          selectedAccountIds.includes(c.id)
                        )}
                        className="px-3 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Delete only the users or customers selected in the table"
                      >
                        Delete Selected {activeTab === 'customers' ? 'Customer' : 'User'}{customers.filter(c =>
                          (activeTab === 'customers' ? c.accountType === 'customer' : c.accountType !== 'customer') &&
                          selectedAccountIds.includes(c.id)
                        ).length === 1 ? '' : 's'} ({customers.filter(c =>
                          (activeTab === 'customers' ? c.accountType === 'customer' : c.accountType !== 'customer') &&
                          selectedAccountIds.includes(c.id)
                        ).length})
                      </button>
                      <button onClick={handleExportAccounts} className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold">
                        Export CSV
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                          <th className="p-4">
                            <input
                              type="checkbox"
                              aria-label="Select all visible accounts"
                              checked={customers.filter(c => activeTab === 'customers' ? c.accountType === 'customer' : c.accountType !== 'customer').length > 0 && customers.filter(c => activeTab === 'customers' ? c.accountType === 'customer' : c.accountType !== 'customer').every(c => selectedAccountIds.includes(c.id))}
                              onChange={event => {
                                const visibleIds = customers
                                  .filter(c => activeTab === 'customers' ? c.accountType === 'customer' : c.accountType !== 'customer')
                                  .map(c => c.id);
                                setSelectedAccountIds(current => event.target.checked
                                  ? Array.from(new Set([...current, ...visibleIds]))
                                  : current.filter(id => !visibleIds.includes(id)));
                              }}
                            />
                          </th>
                          <th className="p-4">Customer ID</th>
                          <th className="p-4">Account Type</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Name</th>
                          <th className="p-4">Email</th>
                          <th className="p-4">Mobile</th>
                          <th className="p-4">Category</th>
                          <th className="p-4">Subscription</th>
                          <th className="p-4">Payment Status</th>
                          <th className="p-4">Telegram</th>
                          <th className="p-4">Trial Start Date</th>
                          <th className="p-4">Trial Expiry Date</th>
{activeTab === 'customers' && <th className="p-4">Paid Start Date</th>}
                          {activeTab === 'customers' && <th className="p-4">Paid Expiry Date</th>}
                          <th className="p-4 text-right">Admin Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {customers.filter(c => activeTab === 'customers' ? c.accountType === 'customer' : c.accountType !== 'customer').map(c => (
                          <tr key={c.id} className="hover:bg-slate-50/50">
                            <td className="p-4">
                              <input
                                type="checkbox"
                                aria-label={`Select ${c.name || c.email}`}
                                checked={selectedAccountIds.includes(c.id)}
                                onChange={event => setSelectedAccountIds(current => event.target.checked
                                  ? [...current, c.id]
                                  : current.filter(id => id !== c.id))}
                              />
                            </td>
                            <td className="p-4 font-mono font-bold text-indigo-700">{c.customerNumber || '0000000'}</td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${c.accountType === 'customer' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
                                {c.accountType === 'customer' ? 'Customer' : 'User'}
                              </span>
                            </td>
                            <td className="p-4"><span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${c.lifecycleStatus === 'active' ? 'bg-emerald-100 text-emerald-800' : c.lifecycleStatus === 'deleted' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>{(c.lifecycleStatus || 'active') === 'active' ? (c.accountType === 'customer' ? 'Paid' : 'Free') : c.lifecycleStatus}</span></td>
                            <td className="p-4 font-semibold text-slate-900">{c.name}</td>
                            <td className="p-4 text-slate-600">{c.email}</td>
                            <td className="p-4 font-mono text-slate-600">
                              {c.mobile}
                            </td>
                            <td className="p-4 text-slate-600">{c.categoryTitle || c.category || '—'}</td>
                            <td className="p-4">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                                c.subscriptionStatus === 'active_paid'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : c.subscriptionStatus === 'pending_approval'
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : c.subscriptionStatus === 'stopped'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}>
                                {c.subscriptionStatus.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="p-4 capitalize font-semibold text-slate-700">
                              {c.accountType === 'customer' ? c.paymentStatus : 'Free'}
                            </td>
                            <td className="p-4">
                              {c.telegramConnected ? (
                                <span className="text-emerald-600 font-medium">
                                  Connected
                                </span>
                              ) : (
                                <span className="text-slate-400">
                                  Not Connected
                                </span>
                              )}
                            </td>
                            <td className="p-4 font-mono text-slate-500">
                              {c.trialStart && c.trialStart !== '0'
                                ? new Date(c.trialStart).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })
                                : '0'}
                            </td>
                            <td className="p-4 font-mono text-slate-500">
                              {c.trialExpiry && c.trialExpiry !== '0'
                                ? new Date(c.trialExpiry).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })
                                : '0'}
                            </td>
{activeTab === 'customers' && (
                            <td className="p-4 font-mono text-slate-500">
                              {c.paidStart && c.paidStart !== '0'
                                ? new Date(c.paidStart).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })
                                : '0'}
                            </td>
                            )}
                            {activeTab === 'customers' && <td className="p-4 font-mono text-slate-500">
                              {c.paidExpiry && c.paidExpiry !== '0'
                                ? new Date(c.paidExpiry).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })
                                : '0'}
                            </td>}
                            <td className="p-4 text-right space-x-1.5">
                              {c.email !== 'mihirkapuria@gmail.com' && (c.lifecycleStatus || 'active') !== 'deleted' ? (
                                <>
                                  {c.subscriptionStatus !== 'stopped' && (
                                    <button
                                      onClick={() => handleSetCustomerStatus(c.id, 'stopped')}
                                      className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white font-semibold rounded"
                                      title="Manually Stop Subscription"
                                    >
                                      Stop
                                    </button>
                                  )}

                                  <button
                                    onClick={() => handleEditAccount(c)}
                                    className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded"
                                    title="Edit account details"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleResetPassword(c.id, c.email)}
                                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded"
                                    title="Require account holder to reset password"
                                  >
                                    Require Reset
                                  </button>
                                  {(c.lifecycleStatus || 'active') === 'active' && <>
                                    <button onClick={() => handleLifecycleChange(c, 'deactivated')} className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded">Deactivate</button>
                                    <button onClick={() => handleLifecycleChange(c, 'transferred')} className="px-2.5 py-1 bg-orange-600 hover:bg-orange-500 text-white font-semibold rounded">Transfer</button>
                                  </>}
                                  {c.lifecycleStatus && c.lifecycleStatus !== 'active' && c.lifecycleStatus !== 'deleted' && <button onClick={() => handleLifecycleChange(c, 'active')} className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold rounded">Reactivate</button>}
                                  {c.lifecycleStatus !== 'deleted' && <button
                                    onClick={() => handleDeleteAccount(c)}
                                    className="px-2.5 py-1 bg-red-700 hover:bg-red-600 text-white font-semibold rounded"
                                    title={c.accountType === 'customer' ? "Mark customer as deleted while retaining the customer ID and financial history" : "Permanently delete the free-tier user and associated personal data; reserve the 7-digit ID"}
                                  >
                                    Delete
                                  </button>}
                                </>
                              ) : (c.lifecycleStatus || 'active') === 'deleted' ? (
                                <span className="text-red-600 font-semibold">Deleted — no actions available</span>
                              ) : null}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* PAYMENTS TAB */}
              {activeTab === 'payments' && (
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900">
                      Payment Submissions & UTR Verification
                    </h3>
                    <span className="text-xs text-slate-500 font-mono">
                      Pending: {payments.filter(p => p.status === 'pending').length}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                          <th className="p-4">Customer</th>
                          <th className="p-4">Amount</th>
                          <th className="p-4">UTR Reference</th>
                          <th className="p-4">Notes</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Submitted At</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {payments.map(p => (
                          <tr key={p.id} className="hover:bg-slate-50/50">
                            <td className="p-4">
                              <div className="font-semibold text-slate-900">
                                {p.userName}
                              </div>
                              <div className="text-slate-500">
                                {p.userEmail}
                              </div>
                            </td>
                            <td className="p-4 font-mono font-semibold text-slate-900">
                              ₹{p.totalAmount}
                            </td>
                            <td className="p-4 font-mono font-bold text-indigo-600">
                              {p.utr}
                            </td>
                            <td className="p-4 text-slate-600">
                              {p.notes || '-'}
                            </td>
                            <td className="p-4">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                                p.status === 'verified'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : p.status === 'rejected'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}>
                                {p.status}
                              </span>
                            </td>
                            <td className="p-4 text-slate-500">
                              {p.submittedAt
                                ? new Date(p.submittedAt).toLocaleString()
                                : '-'}
                            </td>
                            <td className="p-4 text-right space-x-2">
                              {p.status === 'pending' ? (
                                <>
                                  <button
                                    onClick={() => handleVerifyPayment(p.id, 'approve')}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-colors"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => handleVerifyPayment(p.id, 'reject')}
                                    className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg transition-colors"
                                  >
                                    Reject
                                  </button>
                                </>
                              ) : (
                                <span className="text-slate-400 italic">
                                  Processed
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* AUDIT LOGS TAB */}
              {activeTab === 'audit' && (
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900">
                      Administrative Audit Trail
                    </h3>
                    <span className="text-xs text-slate-500 font-mono">
                      Total Logs: {auditLogs.length}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                          <th className="p-4">Timestamp</th>
                          <th className="p-4">Administrator</th>
                          <th className="p-4">Action</th>
                          <th className="p-4">Details</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {auditLogs.map(log => (
                          <tr key={log.id} className="hover:bg-slate-50/50">
                            <td className="p-4 font-mono text-slate-500">
                              {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td className="p-4 font-semibold text-slate-900">
                              {log.adminEmail}
                            </td>
                            <td className="p-4 font-mono text-indigo-600">
                              {log.action}
                            </td>
                            <td className="p-4 text-slate-600">
                              {log.details}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )
        )}
      {categoryPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">
              {categoryPicker.mode === 'create' ? 'Select news category' : 'Change news category'}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Choose a category by its name. MyDigitAsset will save the matching Category ID automatically.
            </p>
            <label htmlFor="account-category-select" className="mt-5 block text-sm font-semibold text-slate-700">
              News category
            </label>
            <select
              id="account-category-select"
              value={categoryPicker.category}
              onChange={event => setCategoryPicker(current => current ? { ...current, category: event.target.value } : current)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.title}</option>
              ))}
            </select>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCategoryPicker(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCategorySelection}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {categoryPicker.mode === 'create' ? 'Create account' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};