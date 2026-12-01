import {
  ANNUAL_SUBSCRIPTION_FINAL_PRICE,
  HOST_URL,
  MONTHLY_SUBSCRIPTION_FINAL_PRICE,
  MULTI_DAY_TRIP_INTERMEDIATE_DAYS_DISTANCE,
  QUARTERLY_SUBSCRIPTION_FINAL_PRICE,
} from "@ryogo-travel-app/api/apiConfig"
import { NewBookingRequestDataType } from "@ryogo-travel-app/api/types/booking.types"
import {
  BookingTypeEnum,
  OrderTypeEnum,
  UserLangEnum,
} from "@ryogo-travel-app/db/schema"
import { clsx, type ClassValue } from "clsx"
import { addDays, differenceInDays, differenceInMinutes } from "date-fns"
import moment from "moment"
import { twMerge } from "tailwind-merge"
import { SupportedImageFormats } from "./regex"
import {
  DASHBOARD_USER_AWAY_MINUTES,
  DASHBOARD_USER_ONLINE_MINUTES,
  FEEDBACK_DISPLAY_CHANCE,
  MAX_FILE_UPLOAD_SIZE,
} from "./uiConfig"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatIndianCurrency(amount: number, showDecimal = false) {
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: showDecimal ? 2 : 0,
  })
}

export function getLang(locale: UserLangEnum) {
  switch (locale) {
    case UserLangEnum.HINDI:
      return "hi"
    case UserLangEnum.ASSAMESE:
      return "as"
    case UserLangEnum.ENGLISH:
      return "en-IN"
  }
}

export function getLangDisplay(locale: UserLangEnum) {
  switch (locale) {
    case UserLangEnum.HINDI:
      return "हिंदी"
    case UserLangEnum.ASSAMESE:
      return "অসমীয়া"
    case UserLangEnum.ENGLISH:
      return "English"
  }
}

export function checkImageFileSize(file: FileList, optional?: boolean) {
  if (optional && file.length < 1) return true
  return file[0] && file[0].size < MAX_FILE_UPLOAD_SIZE
}

export function checkImageFileType(file: FileList, optional?: boolean) {
  if (optional && file.length < 1) return true
  return file[0] && SupportedImageFormats.includes(file[0].type)
}

export function getOnlineStatus(time?: Date | null) {
  if (!time) return "Offline"
  const minutes = differenceInMinutes(new Date(), time)
  if (minutes <= DASHBOARD_USER_ONLINE_MINUTES) {
    return "Online"
  }
  if (minutes <= DASHBOARD_USER_AWAY_MINUTES) {
    return "Away"
  }
  return "Offline"
}

export function shouldDisplayFeedback(chance?: number) {
  return Math.random() < (chance ?? FEEDBACK_DISPLAY_CHANCE)
}

// export function getEnumValueDisplayPairs<T extends object>(
//   enumType: T,
// ): { display: string; value: T[keyof T] }[] {
//   return Object.keys(enumType).map((key) => ({
//     value: enumType[key as keyof T],
//     display: key,
//   }))
// }

// export function getArrayValueDisplayPairs<T extends object>(
//   arrayType: T,
// ): { display: string; value: string }[] {
//   return Object.keys(arrayType).map((key) => ({
//     value: key,
//     display: key,
//   }))
// }

// export function getStringValueDisplayPairs(
//   stringType: string[],
// ): { display: string; value: string }[] {
//   return stringType.map((key) => ({
//     value: key,
//     display: key,
//   }))
// }

export function getDisplayTime(time: string) {
  return moment(time, "hh:mm:ss").format("h:mm a")
}

export function getDisplayEndDate(
  startDate: Date,
  endDate: Date,
  actualStartDate?: Date | null,
  actualEndDate?: Date | null,
) {
  if (actualEndDate) {
    return actualEndDate
  }
  if (actualStartDate) {
    if (differenceInDays(actualStartDate, endDate) > 0) {
      return addDays(actualStartDate, differenceInDays(endDate, startDate))
    }
  }
  return endDate
}

// export function getCombinedDateTime(date: Date, time: string | null) {
//   if (!time) {
//     return date
//   }
//   // 1. Ensure dateObj is a Date object (make a copy to avoid mutation)
//   const combinedDateTime = new Date(date.getTime())

//   // 2. Parse the time string (assuming "HH:MM" or "HH:MM:SS" format)
//   const timeParts = time.split(":")
//   if (!timeParts[0] || !timeParts[1]) {
//     return date
//   }
//   const hours = parseInt(timeParts[0], 10)
//   const minutes = parseInt(timeParts[1], 10)
//   const seconds = parseInt(timeParts[2] || "0", 10) // Default to 0 seconds if not provided

//   // 3. Set the time components on the combined date object (local time)
//   combinedDateTime.setHours(hours)
//   combinedDateTime.setMinutes(minutes)
//   combinedDateTime.setSeconds(seconds)
//   combinedDateTime.setMilliseconds(0) // Optional: reset milliseconds

//   return combinedDateTime
// }

//Generating file upload path names
export function generateAgencyLogoPathName(agencyId: string) {
  return `agencies/${agencyId}/${agencyId}-logo`
}

export function generateAgencyQRCodePathName(agencyId: string) {
  return `agencies/${agencyId}/${agencyId}-qrCode`
}

export function generateUserPhotoPathName(userId: string) {
  return `users/${userId}/${userId}-photo`
}

export function generateUserSupportTicketPhotoPathName(
  userId: string,
  ticketId: string,
) {
  return `users/${userId}/supportTickets/${ticketId}/${ticketId}-photo`
}

export function generateInsurancePhotoPathName(vehicleId: string) {
  return `vehicles/${vehicleId}/${vehicleId}-insurancePhoto`
}

export function generateRCPhotoPathName(vehicleId: string) {
  return `vehicles/${vehicleId}/${vehicleId}-rcPhoto`
}

export function generatePUCPhotoPathName(vehicleId: string) {
  return `vehicles/${vehicleId}/${vehicleId}-pucPhoto`
}

export function generateVehiclePhotoPathName(vehicleId: string) {
  return `vehicles/${vehicleId}/${vehicleId}-vehiclePhoto`
}

export function generateLicensePhotoPathName(driverId: string) {
  return `drivers/${driverId}/${driverId}-licensePhoto`
}

export function generateCustomerPhotoPathName(customerId: string) {
  return `customers/${customerId}/${customerId}-photo`
}

export function generateExpensePhotoPathName(
  bookingId: string,
  expenseId: string,
) {
  return `bookings/${bookingId}/expenses/${expenseId}/${expenseId}-photo`
}

export function generateTransactionPhotoPathName(
  bookingId: string,
  txnId: string,
) {
  return `bookings/${bookingId}/transactions/${txnId}/${txnId}-photo`
}

export function generateTripLogPhotoPathName(
  bookingId: string,
  tripLogId: string,
) {
  return `bookings/${bookingId}/tripLogs/${tripLogId}/${tripLogId}-photo`
}

export function generateBookingQuotePathName(bookingId: string) {
  return `bookings/${bookingId}/${bookingId}-quote`
}

export function generateBookingConfirmationPathName(bookingId: string) {
  return `bookings/${bookingId}/${bookingId}-confirmation`
}

export function generateBookingInvoicePathName(bookingId: string) {
  return `bookings/${bookingId}/${bookingId}-invoice`
}

export function generateSubscriptionInvoicePathName(
  agencyId: string,
  orderId: string,
) {
  return `agencies/${agencyId}/orders/${orderId}/${orderId}-ryogo-invoice`
}

export function getBookingTrackingLink(id: string, hostUrl?: string) {
  return `${hostUrl ?? HOST_URL}/track/booking/${id}`
}

export function getAverageRating(ratings: number[]) {
  if (ratings.length === 0) return "0"
  if (ratings.length === 1 && ratings[0]) {
    return ratings[0].toString()
  }
  return (ratings.reduce((a, c) => a + c, 0) / ratings.length)
    .toFixed(1)
    .toString()
}

//Get trip duration
export function getTripDuration(startDate: Date, endDate: Date) {
  return differenceInDays(endDate, startDate) + 1
}

//Calculate driver allowance days
function getTripAllowanceDays(type: BookingTypeEnum, days: number) {
  if (type === BookingTypeEnum.Round) {
    if (days > 1) {
      //For round trip, double the driver allowance if not returning same day
      return 2
    }
    //If returning same day, give 1 day allowance
    return 1
  }
  if (type === BookingTypeEnum.MultiDay) {
    //For multi day trip, driver allowance is for each day
    return days
  }
  //One way
  return 1
}

//Calculate estimated trip distance
function getEstimatedTripDistance(
  type: BookingTypeEnum,
  days: number,
  distance: number,
) {
  if (type === BookingTypeEnum.Round) {
    //For round trip, double the distance
    return distance * 2
  } else if (type === BookingTypeEnum.MultiDay) {
    if (days < 3) {
      //Treat like round trip
      return distance * 2
    }
    //For longer multi day trip, add extra tour distance for intermediate days @ X(50) km/day
    return distance * 2 + (days - 2) * MULTI_DAY_TRIP_INTERMEDIATE_DAYS_DISTANCE
  }
  //One way
  return distance
}

//Calculate estimated total price
export function getEstimatedTotalPrice(data: NewBookingRequestDataType) {
  const days = getTripDuration(data.startDate, data.endDate)
  const commissionRate = data.selectedCommissionRate ?? 0

  const totalAllowanceDays = getTripAllowanceDays(data.type, days)
  const totalDistance = getEstimatedTripDistance(
    data.type,
    days,
    data.citydistance,
  )

  const totalAcPrice =
    data.needsAc && data.selectedAcChargePerDay
      ? Math.round(data.selectedAcChargePerDay * totalAllowanceDays)
      : 0

  const totalVehiclePrice = Math.round(totalDistance * data.selectedRatePerKm)
  const totalDriverAllowance = data.selectedAllowancePerDay
    ? Math.round(totalAllowanceDays * data.selectedAllowancePerDay)
    : 0

  const netPrice = totalVehiclePrice + totalDriverAllowance + totalAcPrice

  const totalCommission = Math.round((netPrice * commissionRate) / 100)

  const totalAmount = netPrice + totalCommission

  return {
    totalVehiclePrice,
    totalDistance,
    totalDriverAllowance,
    totalAcPrice,
    totalCommission,
    totalAmount,
    totalAllowanceDays,
  }
}

//Calculate actual total price
export function getActualTotalPrice(
  type: BookingTypeEnum,
  startDate: Date,
  endDate: Date,
  ratePerKm: number,
  acChargePerDay: number,
  commissionRate: number,
  allowancePerDay: number,
  actualDistance: number,
) {
  const tripAllowanceDays = getTripAllowanceDays(
    type,
    getTripDuration(startDate, endDate),
  )

  const totalVehiclePrice = Math.round(actualDistance * ratePerKm)
  const totalDriverAllowance = Math.round(tripAllowanceDays * allowancePerDay)
  const totalACPrice = Math.round(tripAllowanceDays * acChargePerDay)

  const netPrice = totalVehiclePrice + totalDriverAllowance + totalACPrice
  const totalCommission = Math.round((netPrice * commissionRate) / 100)

  const totalAmount = netPrice + totalCommission
  return {
    totalVehiclePrice,
    totalDriverAllowance,
    totalACPrice,
    totalCommission,
    totalAmount,
  }
}

export function getSubscriptionPlanPrice(plan: OrderTypeEnum) {
  switch (plan) {
    case OrderTypeEnum.ANNUAL:
      return ANNUAL_SUBSCRIPTION_FINAL_PRICE
    case OrderTypeEnum.QUARTERLY:
      return QUARTERLY_SUBSCRIPTION_FINAL_PRICE
    case OrderTypeEnum.MONTHLY:
      return MONTHLY_SUBSCRIPTION_FINAL_PRICE
  }
}
