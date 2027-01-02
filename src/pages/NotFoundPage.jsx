import { useTranslation } from 'react-i18next';

function NotFoundPage() {
    const { t } = useTranslation();

    return (
        <div>{t('notFound.title')}</div>
    )
}

export default NotFoundPage;