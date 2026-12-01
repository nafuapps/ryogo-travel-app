"use client"

import { midTripAction } from "@/app/actions/bookings/midTripAction"
import {
  RyogoDefaultButton,
  RyogoOutlineButton,
} from "@/components/buttons/ryogoButtons"
import {
  RyogoFileInput,
  RyogoInput,
  RyogoTextarea,
} from "@/components/form/ryogoFormFields"
import { FormContentWrapper, FormWrapper } from "@/components/page/pageWrappers"
import {
  Sheet,
  SheetContent,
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
} from "@/lib/uiConfig"
import { checkImageFileSize, checkImageFileType } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { FindBookingDetailsByIdType } from "@ryogo-travel-app/api/services/booking.services"
import { LatLongType } from "@ryogo-travel-app/api/types/location.types"
import { TripLogTypesEnum } from "@ryogo-travel-app/db/schema"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import z from "zod"

export default function MidTripSheet({
  booking,
  latLong,
  nextStep,
}: {
  booking: NonNullable<FindBookingDetailsByIdType>
  latLong: LatLongType
  nextStep: TripLogTypesEnum
}) {
  const t = useTranslations("Rider.MyBooking.MidTrip")
  const router = useRouter()

  const [open, setOpen] = useState(false)

  const vehicleOdoReading = booking.assignedVehicle?.odometerReading

  const minOdo = vehicleOdoReading ?? MIN_ODOMETER_LIMIT

  const maxOdo = vehicleOdoReading
    ? vehicleOdoReading + booking.estimatedTotalDistance
    : MAX_ODOMETER_LIMIT

  const schema = z.object({
    odometerReading: z.coerce
      .number<number>(t("Field1.Error1"))
      .min(minOdo, t("Field1.Error2", { minOdo: minOdo }))
      .max(maxOdo, t("Field1.Error3", { maxOdo: maxOdo }))
      .multipleOf(1, t("Field1.Error4"))
      .nonnegative(t("Field1.Error5"))
      .nonoptional(t("Field1.Error1")),
    tripLogPhoto: FileRegex.refine((file) => {
      return checkImageFileSize(file, true)
    }, t("Field2.Error1"))
      .refine((file) => {
        return checkImageFileType(file, true)
      }, t("Field2.Error2"))
      .optional(),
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
    const result = await midTripAction({
      data: {
        agencyId: booking.agencyId,
        bookingId: booking.id,
        driverId: driverId,
        vehicleId: vehicleId,
        type: nextStep,
        odometerReading: values.odometerReading,
        remarks: values.remarks,
        tripLogPhoto: await compressImage(values.tripLogPhoto),
        lat: latLong.latitude,
        long: latLong.longitude,
      },
      assignedDriverUserId: booking.assignedDriver?.userId,
    })
    if (result) {
      router.refresh()
      setOpen(false)
      toast.success(t("Success", { type: nextStep }))
    } else {
      toast.error(t("Error", { type: nextStep }))
      router.replace("/rider/myBookings")
    }
  }

  const title =
    nextStep === TripLogTypesEnum.ARRIVED
      ? t("Title.Arrived")
      : nextStep === TripLogTypesEnum.PICKED_UP
        ? t("Title.PickedUp")
        : t("Title.Dropped")

  const confirm =
    nextStep === TripLogTypesEnum.ARRIVED
      ? t("Confirm.Arrived")
      : nextStep === TripLogTypesEnum.PICKED_UP
        ? t("Confirm.PickedUp")
        : t("Confirm.Dropped")

  return (
    <Sheet open={open} onOpenChange={() => setOpen(!open)}>
      <SheetTrigger asChild>
        <RyogoDefaultButton label={title} size="lg" />
      </SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <FormWrapper<SchemaType>
          id="midTrip"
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
              description={t("Field2.Description", { type: nextStep })}
            />
            <RyogoTextarea
              name="remarks"
              label={t("Field3.Title")}
              placeholder={t("Field3.Placeholder")}
            />
          </FormContentWrapper>
        </FormWrapper>
        <SheetFooter>
          <RyogoDefaultButton
            type="submit"
            disabled={form.formState.isSubmitting}
            showSpinner={form.formState.isSubmitting}
            form="midTrip"
            label={form.formState.isSubmitting ? t("Loading") : confirm}
          />
          <RyogoOutlineButton
            label={t("Close")}
            type="button"
            disabled={form.formState.isSubmitting}
            onClick={() => setOpen(false)}
          />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
