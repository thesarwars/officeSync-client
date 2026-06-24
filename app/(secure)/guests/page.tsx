import GuestComponent from "@/components/modules/dashboard/settings/Members/Guests/GuestComponent";
import MembersGuestsTabs from "@/components/modules/dashboard/settings/Members/MembersGuestsTabs";

const GuestsPage = () => {
  return (
    <div className="lg:px-6 px-0 lg:pt-0 pt-4">
      <div className="bg-white rounded-lg w-full min-h-screen">
        <MembersGuestsTabs />
        <GuestComponent />
      </div>
    </div>
  );
};

export default GuestsPage;
