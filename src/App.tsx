import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PdfCanvasViewer } from './components/PdfCanvasViewer';
import { FieldEditorDrawer } from './components/FieldEditorDrawer';
import { FocusFillView } from './components/FocusFillView';
import { HistoryPanel } from './components/HistoryPanel';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { SmartAutoFillModal } from './components/SmartAutoFillModal';
import { PdfUploader } from './components/PdfUploader';
import { DetectedField, DocumentHistoryItem, SupabaseConfig } from './types';
import { INITIAL_SAMPLE_FIELDS, SAMPLE_DOCUMENT_TITLE, SampleTemplate } from './data/sampleDocument';
import { generateFilledPdf, downloadFile } from './utils/pdfEngine';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'editor' | 'fill' | 'history' | 'supabase'>('editor');
  const [hasDocument, setHasDocument] = useState<boolean>(true); // Pre-loaded with sample
  const [fileName, setFileName] = useState<string>(SAMPLE_DOCUMENT_TITLE);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [fields, setFields] = useState<DetectedField[]>(INITIAL_SAMPLE_FIELDS);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageCount, setPageCount] = useState<number>(1);
  const [previewMode, setPreviewMode] = useState<boolean>(false);
  const [isAutoFillOpen, setIsAutoFillOpen] = useState<boolean>(false);
  const [isAiDetecting, setIsAiDetecting] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  // PWA install event
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isPwaInstallable, setIsPwaInstallable] = useState<boolean>(false);

  // History Log state
  const [historyItems, setHistoryItems] = useState<DocumentHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('preenchendo_ai_history');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'hist_sample_1',
        fileName: SAMPLE_DOCUMENT_TITLE,
        fileSize: 1024 * 180,
        fileType: 'application/pdf',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1,
        pageCount: 1,
        fields: INITIAL_SAMPLE_FIELDS,
      },
    ];
  });

  // Supabase Config state
  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>(() => {
    try {
      const saved = localStorage.getItem('preenchendo_ai_supabase');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { url: '', anonKey: '', storageBucket: 'pdf-documents', enabled: false };
  });

  // Monitor online status & PWA prompt
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsPwaInstallable(true);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('preenchendo_ai_history', JSON.stringify(historyItems));
    } catch {}
  }, [historyItems]);

  // Load sample template (Template 1 or Template 2)
  const handleSelectTemplate = (template: SampleTemplate) => {
    setFileName(template.fileName);
    setFields(template.fields);
    setPdfBytes(null);
    setHasDocument(true);
    setCurrentPage(1);
    setPageCount(1);
    setSelectedFieldId(null);
    setCurrentTab('editor');
  };

  // Upload Custom PDF
  const handleFileUpload = async (file: File) => {
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    setPdfBytes(bytes);
    setFileName(file.name);
    setHasDocument(true);
    setCurrentPage(1);
    setPageCount(1);
    setSelectedFieldId(null);

    // Initial gap detection algorithm call
    setIsAiDetecting(true);
    try {
      const response = await fetch('/api/detect-fields', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ocrText: file.name,
          pageNumber: 1,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.fields && data.fields.length > 0) {
          setFields(data.fields);
        } else {
          setFields(INITIAL_SAMPLE_FIELDS);
        }
      }
    } catch {
      setFields(INITIAL_SAMPLE_FIELDS);
    } finally {
      setIsAiDetecting(false);
    }

    setCurrentTab('editor');
  };

  // Re-detect with AI endpoint
  const handleDetectWithAi = async () => {
    setIsAiDetecting(true);
    try {
      const response = await fetch('/api/detect-fields', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageNumber: currentPage,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.fields && data.fields.length > 0) {
          setFields(data.fields);
        }
      }
    } catch (err) {
      console.warn('AI detection fallback:', err);
    } finally {
      setIsAiDetecting(false);
    }
  };

  // Update a field
  const handleUpdateField = (updatedField: DetectedField) => {
    setFields((prev) =>
      prev.map((f) => (f.id === updatedField.id ? updatedField : f))
    );
  };

  // Delete field
  const handleDeleteField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    if (selectedFieldId === id) setSelectedFieldId(null);
  };

  // Add field manually
  const handleAddField = () => {
    const newField: DetectedField = {
      id: `custom_field_${Date.now()}`,
      pageNumber: currentPage,
      label: `Novo Campo ${fields.length + 1}`,
      type: 'Texto',
      value: '',
      box: { x: 20, y: 40, width: 30, height: 2.5 },
      fontSize: 10,
      fontFamily: 'Helvetica',
      align: 'left',
      color: '#0f172a',
      confidence: 1.0,
      isCustom: true,
    };
    setFields((prev) => [...prev, newField]);
    setSelectedFieldId(newField.id);
  };

  // Smart Auto-Fill batch apply
  const handleApplyAutoFill = (updates: { id: string; value: string }[]) => {
    setFields((prev) =>
      prev.map((field) => {
        const match = updates.find((u) => u.id === field.id);
        if (match) {
          return { ...field, value: match.value };
        }
        return field;
      })
    );

    // Save history snapshot
    saveHistorySnapshot(fields);
  };

  // Save to history snapshot
  const saveHistorySnapshot = (currentFields: DetectedField[]) => {
    const newItem: DocumentHistoryItem = {
      id: `hist_${Date.now()}`,
      fileName,
      fileSize: 1024 * 200,
      fileType: 'application/pdf',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
      pageCount,
      fields: currentFields,
    };
    setHistoryItems((prev) => [newItem, ...prev]);
  };

  // Download export handler
  const handleDownload = async (type: 'flattened' | 'acroform' | 'json') => {
    saveHistorySnapshot(fields);

    if (type === 'json') {
      const jsonStr = JSON.stringify(
        {
          fileName,
          createdAt: new Date().toISOString(),
          fieldCount: fields.length,
          fields,
        },
        null,
        2
      );
      downloadFile(jsonStr, `${fileName.replace('.pdf', '')}_dados.json`, 'application/json');
      return;
    }

    const isFlatten = type === 'flattened';
    const filledPdfBytes = await generateFilledPdf(pdfBytes, fields, isFlatten, fileName);
    const suffix = isFlatten ? '_preenchido.pdf' : '_editavel.pdf';
    downloadFile(filledPdfBytes, `${fileName.replace('.pdf', '')}${suffix}`, 'application/pdf');
  };

  // PWA trigger
  const handleInstallPwa = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(() => {
        setDeferredPrompt(null);
        setIsPwaInstallable(false);
      });
    }
  };

  const selectedField = fields.find((f) => f.id === selectedFieldId) || null;
  const filledCount = fields.filter((f) => f.value && f.value.trim().length > 0).length;

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onUploadClick={() => setHasDocument(false)}
        onSelectTemplate={handleSelectTemplate}
        onOpenAutoFill={() => setIsAutoFillOpen(true)}
        onDownloadClick={handleDownload}
        hasDocument={hasDocument}
        fieldCount={fields.length}
        filledCount={filledCount}
        isPwaInstallable={isPwaInstallable}
        onInstallPwa={handleInstallPwa}
        isOffline={isOffline}
      />

      {/* Body View */}
      <main className="flex-1 flex overflow-hidden">
        {!hasDocument ? (
          <PdfUploader
            onFileSelect={handleFileUpload}
            onSelectTemplate={handleSelectTemplate}
          />
        ) : currentTab === 'editor' ? (
          <>
            <PdfCanvasViewer
              fields={fields}
              selectedFieldId={selectedFieldId}
              onSelectField={setSelectedFieldId}
              onUpdateField={handleUpdateField}
              pageCount={pageCount}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              previewMode={previewMode}
              setPreviewMode={setPreviewMode}
              onDetectWithAi={handleDetectWithAi}
              isAiDetecting={isAiDetecting}
              fileName={fileName}
            />

            <FieldEditorDrawer
              selectedField={selectedField}
              onUpdateField={handleUpdateField}
              onDeleteField={handleDeleteField}
              onAddField={handleAddField}
              onClose={() => setSelectedFieldId(null)}
              totalFieldsCount={fields.length}
            />
          </>
        ) : currentTab === 'fill' ? (
          <FocusFillView
            fields={fields}
            onUpdateField={handleUpdateField}
            onOpenAutoFill={() => setIsAutoFillOpen(true)}
          />
        ) : currentTab === 'history' ? (
          <HistoryPanel
            historyItems={historyItems}
            onLoadHistoryItem={(item) => {
              setFileName(item.fileName);
              setFields(item.fields);
              setHasDocument(true);
              setCurrentTab('editor');
            }}
            onDeleteHistoryItem={(id) =>
              setHistoryItems((prev) => prev.filter((item) => item.id !== id))
            }
            onClearHistory={() => setHistoryItems([])}
          />
        ) : (
          <SupabaseConfigModal
            config={supabaseConfig}
            onSaveConfig={(cfg) => {
              setSupabaseConfig(cfg);
              localStorage.setItem('preenchendo_ai_supabase', JSON.stringify(cfg));
            }}
          />
        )}
      </main>

      {/* AI Smart Auto-Fill Modal */}
      <SmartAutoFillModal
        isOpen={isAutoFillOpen}
        onClose={() => setIsAutoFillOpen(false)}
        fields={fields}
        onApplyFill={handleApplyAutoFill}
      />
    </div>
  );
}
