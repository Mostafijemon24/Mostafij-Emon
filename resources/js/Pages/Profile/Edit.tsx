import AdminLayout from '@/Layouts/AdminLayout';
import { PageProps } from '@/types';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    return (
        <AdminLayout module="settings" title="Your account" description="Your name, sign-in email and password.">

            <div>
                <div className="flex flex-col gap-5">
                    <div className="rounded-[14px] border border-navy/[0.07] bg-white p-[22px]">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="rounded-[14px] border border-navy/[0.07] bg-white p-[22px]">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="rounded-[14px] border border-navy/[0.07] bg-white p-[22px]">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
