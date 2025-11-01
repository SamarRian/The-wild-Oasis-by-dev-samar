"use server";

import { revalidatePath } from "next/cache";
import { auth, signIn, signOut } from "./auth";
import { supabase } from "./supabase";
import { getBookings } from "./data-service";
import { redirect } from "next/navigation";

export async function updateGuestAction(formData) {
  const session = await auth();
  console.log(session, "sessiondarta");
  if (!session) throw new Error("you must be logged in");
  const nationalID = formData.get("nationalID");
  const [nationality, countryFlag] = formData.get("nationality").split("%");
  const alphaNumRegex = /^[a-zA-Z0-9]{6,12}$/;
  if (!alphaNumRegex.test(nationalID))
    throw new Error("Please provide the valid nationalID");
  const updatedData = {
    nationality,
    nationalID,
    countryFlag,
  };

  const { data, error } = await supabase
    .from("guests")
    .update(updatedData)
    .eq("id", session.user.guestId);

  if (error) {
    console.error(error);
    throw new Error("Guest could not be updated");
  }
  revalidatePath("/account/profile");
}

export async function createBooking(bookedData, formData) {
  const session = await auth();
  if (!session) throw new Error("you must be logged in");
  const newBooking = {
    ...bookedData,
    numGuests: Number(formData.get("numGuests")),
    guestId: session.user.guestId,
    observations: formData.get("observations").slice(0, 1000),
    totalPrice: bookedData.cabinPrice,
    extraPrice: 0,
    isPaid: false,
    hasBreakfast: false,
    status: "unconfirmed",
  };
  console.log(newBooking, "CREATE BOOKING FORM DATA");
  if (!formData) throw new Error("Form is empty");
  const { error } = await supabase.from("bookings").insert([newBooking]);

  if (error) throw new Error("Booking could not be created");
  revalidatePath(`/cabins/${bookedData.cabinId}`);
  redirect("/cabins/thankyou");
}

export async function deleteReservation(bookingID) {
  const session = await auth();
  if (!session) throw new Error("you must be logged in");

  const guestBookings = await getBookings(session.user.guestId);
  const guestBookingsIds = guestBookings.map((booking) => booking.id);
  if (!guestBookingsIds.includes(bookingID))
    throw new Error("you are not allowed to delete this booking");

  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingID);

  if (error) {
    console.error(error);
    throw new Error("Booking could not be deleted");
  }
  revalidatePath("account/reservation");
}

export async function updateReservation(formData) {
  console.log(formData);
  const bookingId = Number(formData.get("bookingId"));
  const session = await auth();
  if (!session) throw new Error("you must be logged in");

  const guestBookings = await getBookings(session.user.guestId);
  const guestBookingsIds = guestBookings.map((booking) => booking.id);
  if (!guestBookingsIds.includes(bookingId))
    throw new Error("you are not allowed to update this booking");

  const updateData = {
    numGuests: Number(formData.get("numGuests")),
    observations: formData.get("observations").slice(0, 1000),
  };

  const { error } = await supabase
    .from("bookings")
    .update(updateData)
    .eq("id", bookingId)
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not be updated");
  }

  revalidatePath(`/account/reservation/edit/${bookingId}`);
  revalidatePath("/account/reservation");

  redirect("/account/reservation");
}

export async function signInAction() {
  await signIn("google", {
    redirectTo: "/account",
  });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
