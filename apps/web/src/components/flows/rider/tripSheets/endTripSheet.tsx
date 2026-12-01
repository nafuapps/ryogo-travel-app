"use client"

import { endTripAction } from "@/app/actions/bookings/endTripAction"
import {
  RyogoDefaultButton,
  RyogoGhostButton,
  RyogoOutlineButton,
} from "@/components/buttons/ryogoButtons"
import {
  RyogoFileInput,
  RyogoInput,
  RyogoRatingInput,
  RyogoTextarea,
} from "@/components/form/ryogoFormFields"
import { FormContentWrapper, FormWrapper } from "@/components/page/pageWrappers"
import { RyogoCaption } from "@/components/typography"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import compressImage from "@/lib/imageCompression"
import { FileRegex } from "@/lib/regex"
import {
  MAX_FIELD_DESC_LENGTH,
  MAX_ODOMETER_LIMIT,
  MIN_ODOMETER_LIMIT,
  TOTAL_RATING_STARS,
} from "@/lib/uiConfig"
import { checkImageFileSize, checkImageFileType } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { FindBookingDetailsByIdType } from "@ryogo-travel-app/api/services/booking.services"
import { LatLongType } from "@ryogo-travel-app/api/types/location.types"
import { TripLogTypesEnum } from "@ryogo-travel-app/db/schema"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import z from "zod"

export default function EndTripSheet({
  booking,
  latLong,
}: {
  booking: NonNullable<FindBookingDetailsByIdType>
  latLong: LatLongType
}) {
  const t = useTranslations("Rider.MyBooking.EndTrip")
  const router = useRouter()

  const [open, setOpen] = useState(false)

  const [customerRating, setCustomerRating] = useState(0)
  const [bookingRating, setBookingRating] = useState(0)

  const vehicleOdoReading = booking.assignedVehicle?.odometerReading

  const minOdo = vehicleOdoReading ?? MIN_ODOMETER_LIMIT

  const maxOdo = vehicleOdoReading
    ? vehicleOdoReading + booking.estimatedTotalDistance
    : MAX_ODOMETER_LIMIT

  const schema = z.object({
    odometerReading: z.coerce
      .number<number>(t("Field1.Error1"))
      .min(minOdo, t("Field1.Error2", { maxOdo: minOdo }))
      .max(maxOdo, t("Field1.Error3"))
      .multipleOf(1, t("Field1.Error4"))
      .nonnegative(t("Field1.Error5"))
      .nonoptional(t("Field1.Error1")),
    tripLogPhoto: FileRegex.refine((file) => {
      return file.length > 0
    }, t("Field2.Error3"))
      .refine((file) => {
        return checkImageFileSize(file)
      }, t("Field2.Error1"))
      .refine((file) => {
        return checkImageFileType(file)
      }, t("Field2.Error2"))
      .nonoptional(t("Field2.Error3")),
    remarks: z
      .string()
      .max(MAX_FIELD_DESC_LENGTH, t("Field3.Error1"))
      .optional(),
  })

  type SchemaType = z.infer<typeof schema>

  const form = useForm<SchemaType>({
    resolver: zodResolver(schema),
  })

  if (!booking.assignedDriverId || !booking.assignedVehicleId) {
    setOpen(false)
    return null
  }
  const vehicleId = booking.assignedVehicleId
  const driverId = booking.assignedDriverId

  const onSubmit = async (values: SchemaType) => {
    const customerRatingData =
      customerRating > 0 && customerRating <= TOTAL_RATING_STARS
        ? customerRating
        : undefined
    const bookingRatingData =
      bookingRating > 0 && bookingRating <= TOTAL_RATING_STARS
        ? bookingRating
        : undefined
    const result = await endTripAction({
      customerRatingData,
      bookingRatingData,
      customerId: booking.customerId,
      assignedDriverUserId: booking.assignedDriver?.userId,
      data: {
        agencyId: booking.agencyId,
        bookingId: booking.id,
        driverId: driverId,
        vehicleId: vehicleId,
        type: TripLogTypesEnum.ENDED,
        odometerReading: values.odometerReading,
        remarks: values.remarks,
        tripLogPhoto: await compressImage(values.tripLogPhoto),
        lat: latLong.latitude,
        long: latLong.longitude,
      },
    })
    if (result) {
      setOpen(false)
      router.refresh()
      toast.success(t("Success"))
    } else {
      toast.error(t("Error"))
      router.replace("/rider/myBookings")
    }
  }

  return (
    <Sheet open={open} onOpenChange={() => setOpen(!open)}>
      <SheetTrigger asChild>
        <RyogoDefaultButton label={t("Title")} size="lg" />
      </SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>{t("Title")}</SheetTitle>
          <SheetDescription>
            <RyogoCaption>{t("Warning")}</RyogoCaption>
          </SheetDescription>
        </SheetHeader>
        <FormWrapper<SchemaType>
          id="endTrip"
          onSubmit={form.handleSubmit(onSubmit)}
          form={form}
        >
          <FormContentWrapper asCard={false} className="px-4 lg:px-5">
            <RyogoInput
              name={"odometerReading"}
              type="tel"
              label={t("Field1.Title")}
              placeholder={t("Field1.Placeholder")}
              description={t("Field1.Description")}
            />
            <RyogoFileInput
              name={"tripLogPhoto"}
              register={form.register("tripLogPhoto")}
              label={t("Field2.Title")}
              placeholder={t("Field2.Placeholder")}
              description={t("Field2.Description")}
            />
            <RyogoTextarea
              name="remarks"
              label={t("Field3.Title")}
              placeholder={t("Field3.Placeholder")}
            />
            <RyogoRatingInput
              name="customerRating"
              label={t("Field4.Title")}
              selectedStars={customerRating}
              setSelectedStars={setCustomerRating}
              totalStars={TOTAL_RATING_STARS}
            />
            <RyogoRatingInput
              name="bookingRating"
              label={t("Field5.Title")}
              selectedStars={bookingRating}
              setSelectedStars={setBookingRating}
              totalStars={TOTAL_RATING_STARS}
            />
          </FormContentWrapper>
        </FormWrapper>
        <SheetFooter>
          <RyogoDefaultButton
            type="submit"
            label={form.formState.isSubmitting ? t("Loading") : t("End")}
            disabled={form.formState.isSubmitting}
            showSpinner={form.formState.isSubmitting}
            form="endTrip"
          />
          <RyogoOutlineButton
            label={t("Close")}
            type="button"
            disabled={form.formState.isSubmitting}
            onClick={() => setOpen(false)}
          />
          <Link
            href={`/rider/myBookings/${booking.id}/expenses/add`}
            prefetch={false}
          >
            <RyogoGhostButton
              type="button"
              disabled={form.formState.isSubmitting}
              form="endTrip"
              className="w-full"
              label={t("AddExpense")}
            />
          </Link>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
