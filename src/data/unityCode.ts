export interface UnityFile {
  name: string;
  path: string;
  description: string;
  code: string;
}

export const UNITY_PROJECT_STRUCTURE = `
Turbo Legends (Unity Project Layout)
├── Assets/
│   ├── _Project/
│   │   ├── Scenes/
│   │   │   ├── MainMenu.unity      (Bosh menyu)
│   │   │   ├── Garage.unity        (Moshina tanlash va Tyuning)
│   │   │   └── CityTrack_01.unity  (Shahar poyga trassasi)
│   │   ├── Scripts/
│   │   │   ├── Core/
│   │   │   │   ├── GameManager.cs       [O'yin holati va hisoblagichlar]
│   │   │   │   └── SaveSystem.cs        [O'yinni saqlash tizimi]
│   │   │   ├── Vehicle/
│   │   │   │   ├── CarController.cs     [Mashina fizikasi va boshqaruvi]
│   │   │   │   ├── CarAI.cs             [Raqib sun'iy intellekti]
│   │   │   │   ├── DriftSystem.cs       [Drift va ball hisoblash drayveri]
│   │   │   │   └── WheelVisuals.cs      [Shinalar aylanishi va burilishi]
│   │   │   ├── Environment/
│   │   │   │   ├── DayNightCycle.cs     [Kun va tun aylanish tizimi]
│   │   │   │   └── WeatherManager.cs    [Yomg'ir va ob-havo effekti]
│   │   │   ├── UI/
│   │   │   │   ├── DashboardUI.cs       [Spidometer va nitro paneli]
│   │   │   │   └── GarageUI.cs          [Tyuning va avtomobil do'koni]
│   │   │   └── Audio/
│   │   │       └── SoundController.cs   [Motor, drift va booster tovushlari]
│   │   ├── Prefabs/
│   │   │   ├── Vehicles/  (20 ta moshina prefablari)
│   │   │   └── Weather/   (Yomg'ir va tuman effekt prefablari)
│   │   └── Materials/
│   │       ├── Asphalt_Wet.mat
│   │       └── NeonNeon.mat
`;

export const UNITY_CSHARP_COMMITTED_FILES: UnityFile[] = [
  {
    name: "CarController.cs",
    path: "Assets/_Project/Scripts/Vehicle/CarController.cs",
    description: "Mashinani harakatlantiruvchi asosiy fizika drayveri. Throttle, tormoz, burilish (steering), g'ildiraklar ishqalanish koeffitsiyenti (tire friction) va Nitro (boost) kuchini boshqaradi. Unity WheelCollider tizimigaga asoslangan.",
    code: `using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace TurboLegends.Vehicle
{
    [RequireComponent(typeof(Rigidbody))]
    public class CarController : MonoBehaviour
    {
        [Header("Fizika va Kuch parametrlar (Upgradable)")]
        public float motorForce = 1500f;
        public float brakeForce = 3000f;
        public float maxSteerAngle = 35f;
        public float maxVelocityKMH = 220f;

        [Header("Nitro Parametrlari")]
        public float nitroForce = 2500f;
        public float maxNitroDuration = 3f;
        private float currentNitroAmount;
        private bool isBoosting = false;

        [Header("G'ildirak Kollayderlari (Wheel Colliders)")]
        public WheelCollider frontLeftWheel;
        public WheelCollider frontRightWheel;
        public WheelCollider rearLeftWheel;
        public WheelCollider rearRightWheel;

        [Header("G'ildirak Vizual Transformlari")]
        public Transform frontLeftTrans;
        public Transform frontRightTrans;
        public Transform rearLeftTrans;
        public Transform rearRightTrans;

        [Header("Tutun va Effektlar")]
        public ParticleSystem driftSmokeLeft;
        public ParticleSystem driftSmokeRight;
        public TrailRenderer tireTrackLeft;
        public TrailRenderer tireTrackRight;

        // Ichki o'zgaruvchilar
        private float horizontalInput;
        private float verticalInput;
        private float currentSteerAngle;
        private float currentBrakeForce;
        private Rigidbody rb;

        // Ommaviy xususiyatlar (UI uchun)
        public float CurrentSpeedKMH => rb != null ? rb.velocity.magnitude * 3.6f : 0f;
        public float NitroPercent => currentNitroAmount / maxNitroDuration;
        public bool IsDrifting { get; private set; }

        private void Start()
        {
            rb = GetComponent<Rigidbody>();
            rb.centerOfMass = new Vector3(0, -0.2f, 0); // Mashina ag'darilmasligi uchun og'irlik markazini pastga suramiz
            currentNitroAmount = maxNitroDuration;
        }

        private void Update()
        {
            GetInput();
            HandleEffects();
        }

        private void FixedUpdate()
        {
            HandleMotor();
            HandleSteering();
            LimitSpeed();
            UpdateWheelPositions();
        }

        private void GetInput()
        {
            horizontalInput = Input.GetAxis("Horizontal");
            verticalInput = Input.GetAxis("Vertical");

            // Nitro tugmasi (Chap Shift keys yoki Mobil knopka)
            if (Input.GetKey(KeyCode.LeftShift) && currentNitroAmount > 0f)
            {
                isBoosting = true;
                currentNitroAmount -= Time.deltaTime;
            }
            else
            {
                isBoosting = false;
                if (currentNitroAmount < maxNitroDuration && !Input.GetKey(KeyCode.LeftShift))
                {
                    currentNitroAmount += Time.deltaTime * 0.2f; // Sekin qayta to'lish
                }
            }

            // Qo'l tormozi (Space) drift uchun g'ildiraklar sirpanishini boshlaydi
            IsDrifting = Input.GetKey(KeyCode.Space) && CurrentSpeedKMH > 30f;
        }

        private void HandleMotor()
        {
            float force = verticalInput * motorForce;

            if (isBoosting)
            {
                force += nitroForce;
            }

            frontLeftWheel.motorTorque = force;
            frontRightWheel.motorTorque = force;

            // Qo'l tormozi bosilganda
            currentBrakeForce = Input.GetKey(KeyCode.Space) ? brakeForce : 0f;
            ApplyBraking();
        }

        private void ApplyBraking()
        {
            frontLeftWheel.brakeTorque = currentBrakeForce * 0.5f;
            frontRightWheel.brakeTorque = currentBrakeForce * 0.5f;
            rearLeftWheel.brakeTorque = currentBrakeForce;
            rearRightWheel.brakeTorque = currentBrakeForce;
        }

        private void HandleSteering()
        {
            currentSteerAngle = horizontalInput * maxSteerAngle;
            frontLeftWheel.steerAngle = currentSteerAngle;
            frontRightWheel.steerAngle = currentSteerAngle;
        }

        private void LimitSpeed()
        {
            float currentSpeed = CurrentSpeedKMH;
            if (currentSpeed > maxVelocityKMH)
            {
                float limitMPS = maxVelocityKMH / 3.6f;
                rb.velocity = rb.velocity.normalized * limitMPS;
            }
        }

        private void HandleEffects()
        {
            // Drift paytida shinalar izzi va tutun chiqarish
            bool emit = IsDrifting;
            if (emit)
            {
                driftSmokeLeft.Play();
                driftSmokeRight.Play();
                tireTrackLeft.emitting = true;
                tireTrackRight.emitting = true;
            }
            else
            {
                driftSmokeLeft.Stop();
                driftSmokeRight.Stop();
                tireTrackLeft.emitting = false;
                tireTrackRight.emitting = false;
            }
        }

        private void UpdateWheelPositions()
        {
            UpdateSingleWheel(frontLeftWheel, frontLeftTrans);
            UpdateSingleWheel(frontRightWheel, frontRightTrans);
            UpdateSingleWheel(rearLeftWheel, rearLeftTrans);
            UpdateSingleWheel(rearRightWheel, rearRightTrans);
        }

        private void UpdateSingleWheel(WheelCollider wc, Transform t)
        {
            Vector3 pos;
            Quaternion rot;
            wc.GetWorldPose(out pos, out rot);
            t.position = pos;
            t.rotation = rot;
        }

        // Tizim yangilanganda tyuning statsni o'rnatish
        public void ApplyUpgrades(float speedMult, float handlingMult, float driftMult, float nitroMult)
        {
            motorForce = 1500f * speedMult;
            maxSteerAngle = 35f * handlingMult;
            nitroForce = 2500f * nitroMult;
            maxVelocityKMH = 220f + (speedMult - 1f) * 60f;
        }
    }
}`
  },
  {
    name: "CarAI.cs",
    path: "Assets/_Project/Scripts/Vehicle/CarAI.cs",
    description: "Sun'iy Intellekt boshqaradigan poygachilar algoritmi. Track bo'ylab joylashtirilgan Node (nuqta) larni kuzatadi. Oldindagi burilishlarga qarab sekinlashish, to'qnashuvlardan qochish (Raycast) datchigi bilan ishlaydi.",
    code: `using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace TurboLegends.Vehicle
{
    public class CarAI : MonoBehaviour
    {
        [Header("AI Sozlamalari")]
        public Transform pathRoot;
        public float maxSteerAngle = 35f;
        public float maxMotorForce = 1200f;
        public float obstacleAvoidRange = 8f;

        [Header("Wheel Colliders")]
        public WheelCollider frontLeftWheel;
        public WheelCollider frontRightWheel;

        private List<Transform> nodes = new List<Transform>();
        private int currentNodeIndex = 0;
        private Rigidbody rb;

        private void Start()
        {
            rb = GetComponent<Rigidbody>();
            
            // Path bo'ylab joylashgan barcha nuqtalarni yig'ib chiqish
            if (pathRoot != null)
            {
                foreach (Transform child in pathRoot)
                {
                    nodes.Add(child);
                }
            }
        }

        private void FixedUpdate()
        {
            if (nodes.Count == 0) return;

            DriveTowardsNode();
            ObstacleAvoidance();
            CheckWaypointDistance();
        }

        private void DriveTowardsNode()
        {
            Vector3 relativeVector = transform.InverseTransformPoint(nodes[currentNodeIndex].position);
            float newSteer = (relativeVector.x / relativeVector.magnitude) * maxSteerAngle;

            frontLeftWheel.steerAngle = newSteer;
            frontRightWheel.steerAngle = newSteer;

            // Motor motor kuchi
            float motorMultiplier = Mathf.Clamp(1.0f - (Mathf.Abs(newSteer) / maxSteerAngle), 0.3f, 1.0f);
            frontLeftWheel.motorTorque = maxMotorForce * motorMultiplier;
            frontRightWheel.motorTorque = maxMotorForce * motorMultiplier;
        }

        private void ObstacleAvoidance()
        {
            RaycastHit hit;
            Vector3 fwd = transform.forward;

            // Oldingi datchik orqali devor yoki boshqa mashinalarni aniqlash
            if (Physics.Raycast(transform.position + transform.up * 0.5f, fwd, out hit, obstacleAvoidRange))
            {
                if (hit.collider.CompareTag("Vehicle") || hit.collider.CompareTag("Wall"))
                {
                    // Yon tomonga keskin burilib qochish
                    float sign = Vector3.Dot(transform.right, hit.normal) > 0f ? 1f : -1f;
                    frontLeftWheel.steerAngle += sign * maxSteerAngle * 0.8f;
                    frontRightWheel.steerAngle += sign * maxSteerAngle * 0.8f;

                    // Tezlikni pasaytirish
                    frontLeftWheel.brakeTorque = 1500f;
                    frontRightWheel.brakeTorque = 1500f;
                }
            }
            else
            {
                frontLeftWheel.brakeTorque = 0f;
                frontRightWheel.brakeTorque = 0f;
            }
        }

        private void CheckWaypointDistance()
        {
            if (Vector3.Distance(transform.position, nodes[currentNodeIndex].position) < 8f)
            {
                currentNodeIndex = (currentNodeIndex + 1) % nodes.Count;
            }
        }
    }
}`
  },
  {
    name: "DriftSystem.cs",
    path: "Assets/_Project/Scripts/Vehicle/DriftSystem.cs",
    description: "Drift tizimi drayveri. Mashinaning orqa yonboshga surilish burchagi (Slip Angle) va tezligini tahlil qilgan holda real vaqtda Drift burchagini aniqlaydi, ochkolar beradi va drift multiplikatorini oshiradi.",
    code: `using UnityEngine;
using System;

namespace TurboLegends.Vehicle
{
    public class DriftSystem : MonoBehaviour
    {
        public static event Action<float, int> OnDriftScoreUpdate; // Drift ballari va multiplikatori

        [Header("Drift Parametrlari")]
        public float minDriftAngle = 12f;
        public float minSpeedKMH = 30f;
        public int pointsPerSec = 100;

        private CarController car;
        private Rigidbody rb;
        
        private float currentDriftScore = 0f;
        private int driftMultiplier = 1;
        private float driftTimer = 0f;

        private void Start()
        {
            car = GetComponent<CarController>();
            rb = GetComponent<Rigidbody>();
        }

        private void Update()
        {
            CheckDrift();
        }

        private void CheckDrift()
        {
            float speed = car.CurrentSpeedKMH;
            if (speed < minSpeedKMH)
            {
                EndDrift();
                return;
            }

            // Mashina yo'nalishi va haqiqiy harakat trayektoriyasi orasidagi farq (slip burchagi)
            Vector3 sideVelocity = transform.InverseTransformDirection(rb.velocity);
            float slipAngle = Mathf.Abs(Mathf.Atan2(sideVelocity.x, sideVelocity.z) * Mathf.Rad2Deg);

            if (slipAngle > minDriftAngle && car.IsDrifting)
            {
                // Drift davom etmoqda
                driftTimer += Time.deltaTime;
                float addedPoints = pointsPerSec * Time.deltaTime * driftMultiplier;
                currentDriftScore += addedPoints;

                // Har 2 soniyada multiplikator ortadi
                if (driftTimer > 2f && driftMultiplier < 5)
                {
                    driftMultiplier++;
                    driftTimer = 0f;
                }

                OnDriftScoreUpdate?.Invoke(currentDriftScore, driftMultiplier);
            }
            else
            {
                // Agar drift uzilsa, 1 soniya kutib tiklanadi
                if (driftTimer > 0f)
                {
                    driftTimer -= Time.deltaTime;
                }
                else
                {
                    EndDrift();
                }
            }
        }

        private void EndDrift()
        {
            if (currentDriftScore > 0f)
            {
                // GameManager.Instance.AddCashAndXPFromDrift(currentDriftScore);
                currentDriftScore = 0f;
                driftMultiplier = 1;
                driftTimer = 0f;
                OnDriftScoreUpdate?.Invoke(0f, 1);
            }
        }
    }
}`
  },
  {
    name: "WeatherManager.cs",
    path: "Assets/_Project/Scripts/Environment/WeatherManager.cs",
    description: "Dinamik ob-havo tizimi. Bulutlilik, havo tuman darajasi (RenderSettings.fogDensity) va Yomg'ir patikl effektlarini silliq o'zgartiradi. Shinaning yerda sirpanishiga ta'sir qiladi.",
    code: `using System.Collections;
using UnityEngine;

namespace TurboLegends.Environment
{
    public class WeatherManager : MonoBehaviour
    {
        public enum WeatherState { Sunny, Rainy, Stormy, Foggy }

        [Header("Ob-havo obyektlari")]
        public ParticleSystem rainParticles;
        public Light sunLight;
        public AudioSource rainSound;

        [Header("Ob-havo sozlamalari")]
        public Color sunnySkyColor = new Color(0.3f, 0.5f, 0.8f);
        public Color rainySkyColor = new Color(0.15f, 0.17f, 0.2f);
        public float lerpSpeed = 1.0f;

        private WeatherState currentState = WeatherState.Sunny;

        public void SetWeather(WeatherState cleanState)
        {
            StopAllCoroutines();
            StartCoroutine(TransitionWeather(cleanState));
        }

        private IEnumerator TransitionWeather(WeatherState target)
        {
            currentState = target;
            float elapsed = 0f;
            float duration = 3.0f; // Silliq o'tish davomiyligi (soniya)

            float startLightIntensity = sunLight.intensity;
            float targetLightIntensity = (target == WeatherState.Sunny) ? 1.4f : 0.4f;

            Color startSkyColor = RenderSettings.skybox.HasProperty("_Tint") ? RenderSettings.skybox.GetColor("_Tint") : Color.gray;
            Color targetSkyColor = (target == WeatherState.Sunny) ? sunnySkyColor : rainySkyColor;

            if (target == WeatherState.Rainy || target == WeatherState.Stormy)
            {
                rainParticles.Play();
                if (rainSound && !rainSound.isPlaying) rainSound.Play();
            }
            else
            {
                rainParticles.Stop();
                if (rainSound) rainSound.Stop();
            }

            while (elapsed < duration)
            {
                elapsed += Time.deltaTime;
                float t = elapsed / duration;

                // Silliq yorug'lik almashinuvi
                sunLight.intensity = Mathf.Lerp(startLightIntensity, targetLightIntensity, t);
                
                // Tuman sozlamalarini o'zgartirish
                RenderSettings.fog = true;
                RenderSettings.fogDensity = Mathf.Lerp(RenderSettings.fogDensity, (target == WeatherState.Foggy) ? 0.04f : 0.005f, t);

                yield return null;
            }
        }
    }
}`
  },
  {
    name: "DayNightCycle.cs",
    path: "Assets/_Project/Scripts/Environment/DayNightCycle.cs",
    description: "Kun va tun almashinuvi drayveri. Sun (Quyosh) aylanish burchagini va yorug'lik intensivligini tizimli ravishda o'zgartirib boradi, kechki va tuni ko'cha chiroqlarini hamda mashina faralarini avtomatik yoqadi.",
    code: `using UnityEngine;

namespace TurboLegends.Environment
{
    public class DayNightCycle : MonoBehaviour
    {
        [Header("Vaqt Sozlamalari")]
        [Tooltip("To'liq sikl davomiyligi (minut hisobida)")]
        public float fullDayLengthInMinutes = 2.0f;
        [Range(0f, 1f)]
        public float timeOfDay = 0.3f; // 0 = Tong, 0.25 = Tush, 0.5 = Kechqurin, 0.75 = Yarim tun

        [Header("Svet va Ekstruziya")]
        public Light sunLight;
        public Gradient sunColorGradient;
        public Gradient ambientColorGradient;

        private void Update()
        {
            // Doimiy aylanish tahlili
            timeOfDay += Time.deltaTime / (fullDayLengthInMinutes * 60f);
            if (timeOfDay >= 1f) timeOfDay = 0f;

            UpdateSunPosition();
        }

        private void UpdateSunPosition()
        {
            // Quyoshni x o'qi bo'yicha 360 burchakda aylantiramiz
            float rotAngle = timeOfDay * 360f - 90f;
            sunLight.transform.localRotation = Quaternion.Euler(rotAngle, 170f, 0f);

            // Svet ranglarini kunga qarab moslash
            sunLight.color = sunColorGradient.Evaluate(timeOfDay);
            RenderSettings.ambientLight = ambientColorGradient.Evaluate(timeOfDay);

            // Agar tun bo'lsa quyosh kuchi o'chadi
            if (timeOfDay > 0.45f && timeOfDay < 0.8f)
            {
                sunLight.intensity = Mathf.Lerp(sunLight.intensity, 0.05f, Time.deltaTime);
            }
            else
            {
                sunLight.intensity = Mathf.Lerp(sunLight.intensity, 1.2f, Time.deltaTime);
            }
        }
    }
}`
  },
  {
    name: "GameManager.cs",
    path: "Assets/_Project/Scripts/Core/GameManager.cs",
    description: "Poyga ssenariysi boshqaruvchisi. Davralar hisobi (Laps), vaqt (Timer), start oldi countdown va finish marralarini boshqaradi. G'alaba qozonilganda moliya va darajani oshiradi.",
    code: `using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

namespace TurboLegends.Core
{
    public class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }

        public event Action<int> OnCountdownTick;
        public event Action OnRaceStart;
        public event Action<bool, int, float> OnRaceFinish; // (IsWin, RewardCash, TimeTaken)

        [Header("Poyga Sozlamalari")]
        public int totalLaps = 3;
        public careerMatch CurrentMatchID;

        private int currentLap = 1;
        private float raceTimer = 0f;
        private bool isRaceActive = false;
        private bool isFinished = false;

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        private void Start()
        {
            StartCoroutine(StartRaceCountdown());
        }

        private void Update()
        {
            if (isRaceActive && !isFinished)
            {
                raceTimer += Time.deltaTime;
            }
        }

        private IEnumerator StartRaceCountdown()
        {
            int tick = 3;
            while (tick > 0)
            {
                OnCountdownTick?.Invoke(tick);
                yield return new WaitForSeconds(1.0f);
                tick--;
            }
            OnCountdownTick?.Invoke(0); // 0 = LETS GO!
            isRaceActive = true;
            OnRaceStart?.Invoke();
        }

        public void OnPlayerCrossFinishLine()
        {
            if (!isRaceActive || isFinished) return;

            if (currentLap < totalLaps)
            {
                currentLap++;
                Debug.Log($"Davra o'tildi. Hozirgi davra: {currentLap}");
            }
            else
            {
                FinishRace(true);
            }
        }

        public void FinishRace(bool playerWon)
        {
            isFinished = true;
            isRaceActive = false;

            int rewardCash = playerWon ? GetMatchReward() : 1000;
            
            // Mahalliy o'yinni saqlashga pulni qo'shamiz
            PlayerPrefs.SetInt("PlayerCash", PlayerPrefs.GetInt("PlayerCash", 0) + rewardCash);
            PlayerPrefs.SetInt("PlayerXP", PlayerPrefs.GetInt("PlayerXP", 0) + (playerWon ? 350 : 100));
            PlayerPrefs.Save();

            OnRaceFinish?.Invoke(playerWon, rewardCash, raceTimer);
        }

        private int GetMatchReward()
        {
            // Trassaga bag'ishlangan dynamic mukofot balli
            return 8500;
        }
    }
}`
  }
];
