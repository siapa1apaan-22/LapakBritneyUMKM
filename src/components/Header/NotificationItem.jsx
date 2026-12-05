import { FiAlertTriangle, FiInfo } from "react-icons/fi";

const NotificationItem = ({ notif, onClick }) => {
  const getStyle = () => {
    if (notif.level === "danger") {
      return {
        icon: <FiAlertTriangle />,
        iconClass: "bg-red-50 dark:bg-red-500/10 text-red-500",
      };
    }

    if (notif.level === "warning") {
      return {
        icon: <FiAlertTriangle />,
        iconClass: "bg-amber-50 dark:bg-amber-500/10 text-amber-500",
      };
    }

    return {
      icon: <FiInfo />,
      iconClass: "bg-brand-50 dark:bg-brand-500/10 text-brand-500",
    };
  };

  const style = getStyle();

  return (
    <button
      type="button"
      onClick={() => onClick(notif)}
      className="w-full px-5 py-4 flex items-start gap-3 text-left hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors duration-200 border-b border-gray-50 dark:border-slate-800 last:border-b-0"
    >
      <div
        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors duration-300 ${style.iconClass}`}
      >
        {style.icon}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-gray-900 dark:text-white">{notif.title}</p>

        <p className="text-xs text-gray-500 dark:text-slate-500 mt-1 leading-relaxed">{notif.message}</p>
      </div>
    </button>
  );
};

export default NotificationItem;
