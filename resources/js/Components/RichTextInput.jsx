import { useEffect, useRef } from 'react';
import { FiBold, FiHash, FiItalic, FiLink2, FiList, FiType } from 'react-icons/fi';

const toolbarButtons = [
    { label: 'Normal', icon: FiType, action: 'formatBlock', value: 'p' },
    { label: 'Negrita', icon: FiBold, action: 'bold' },
    { label: 'Cursiva', icon: FiItalic, action: 'italic' },
    { label: 'Lista', icon: FiList, action: 'insertUnorderedList' },
    { label: 'Numerada', icon: FiHash, action: 'insertOrderedList' },
];

function looksLikeHtml(value) {
    return /<\/?[a-z][\s\S]*>/i.test(value);
}

function normalizeHtml(value) {
    const trimmed = String(value ?? '').trim();

    if (trimmed === '') {
        return '';
    }

    if (looksLikeHtml(trimmed)) {
        return trimmed;
    }

    return `<p>${trimmed}</p>`;
}

export default function RichTextInput({ value, onChange, placeholder = '', className = '' }) {
    const editorRef = useRef(null);

    useEffect(() => {
        const editor = editorRef.current;

        if (!editor) {
            return;
        }

        const normalizedValue = normalizeHtml(value);

        if (editor.innerHTML !== normalizedValue) {
            editor.innerHTML = normalizedValue;
        }
    }, [value]);

    const syncContent = () => {
        const editor = editorRef.current;

        if (!editor) {
            return;
        }

        const nextValue = editor.innerHTML === '<br>' ? '' : editor.innerHTML;
        onChange(nextValue);
    };

    const runCommand = (action, commandValue = null) => {
        const editor = editorRef.current;

        if (!editor) {
            return;
        }

        editor.focus();
        document.execCommand(action, false, commandValue);
        syncContent();
    };

    const insertLink = () => {
        const url = window.prompt('Pega la URL del enlace');

        if (!url) {
            return;
        }

        runCommand('createLink', url);
    };

    return (
        <div className={`rounded-[1.4rem] border border-white/10 bg-white/5 shadow-inner shadow-black/10 ${className}`}>
            <div className="flex flex-wrap gap-2 border-b border-white/10 px-3 py-3">
                {toolbarButtons.map(({ label, icon: Icon, action, value: commandValue }) => (
                    <button
                        key={label}
                        type="button"
                        onClick={() => runCommand(action, commandValue)}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-stone-200 transition hover:bg-white/[0.08]"
                    >
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                    </button>
                ))}

                <button
                    type="button"
                    onClick={insertLink}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-stone-200 transition hover:bg-white/[0.08]"
                >
                    <FiLink2 className="h-3.5 w-3.5" />
                    Enlace
                </button>
            </div>

            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={syncContent}
                data-placeholder={placeholder}
                className="min-h-[220px] w-full px-4 py-4 text-sm text-stone-100 outline-none [&_a]:text-sky-300 [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6 empty:before:pointer-events-none empty:before:text-stone-500 empty:before:content-[attr(data-placeholder)]"
            />
        </div>
    );
}
