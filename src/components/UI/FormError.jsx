const FormError = ({ message, id }) => {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="text-[13px] font-medium text-red-600 dark:text-red-400 mt-1.5 leading-relaxed">
      {message}
    </p>
  );
};

export const inputErrorClass = (hasError, baseClass = "") => {
  const errorClass =
    "border-red-400 dark:border-red-500/50 focus:border-red-500 focus:ring-red-100 dark:focus:ring-red-500/10";
  const normalClass =
    "border-slate-300 dark:border-slate-700 focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-500/10";

  return `${baseClass} ${hasError ? errorClass : normalClass}`.trim();
};

export default FormError;
