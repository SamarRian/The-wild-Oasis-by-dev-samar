import { auth } from "../_lib/auth";

export default async function LoogedInUser() {
  const session = await auth();
  // const { handleUserSession } = useReservationContext();
  // useEffect(
  //   function () {
  //     handleUserSession(session);
  //   },
  //   [handleUserSession, session]
  // );
  return (
    <>
      {session?.user?.image && (
        <img
          className="rounded-full h-8"
          src={session.user.image}
          referrerPolicy="no-referrer"
        />
      )}
    </>
  );
}
